import { isConfigured, listOwnFiles, listPublicFiles } from "./api.js";
import { renderFiles, showListMessage } from "./file-list.js";
import { startSignIn } from "./sign-in.js";
import { startTerminal } from "./terminal.js";
import { startUpload } from "./upload.js";

const SLOW_SERVER_MS = 3000;

async function loadFiles(signedIn) {
	const slowMessage = setTimeout(() => showListMessage("Waking up the server, this can take a minute..."), SLOW_SERVER_MS);
	try {
		const [ownFiles, publicFiles] = await Promise.all([signedIn ? listOwnFiles() : [], listPublicFiles()]);
		const ownIds = new Set(ownFiles.map((file) => file.id));
		const uploads = [
			...ownFiles.map((file) => ({ ...file, isOwn: true })),
			...publicFiles.filter((file) => !ownIds.has(file.id)).map((file) => ({ ...file, isOwn: false })),
		];
		renderFiles(uploads, () => loadFiles(signedIn));
		showListMessage("");
	} catch (error) {
		renderFiles([], () => {});
		showListMessage(`Uploaded files could not be loaded. ${error.message}`);
	} finally {
		clearTimeout(slowMessage);
	}
}

startTerminal();
renderFiles([], () => {}); // resumes show at once, without waiting for the server

let isOwner = false;
const account = await startSignIn((signedIn) => {
	isOwner = signedIn;
	return loadFiles(signedIn);
});
isOwner = account.signedIn ?? false;

startUpload({ requireSignIn: account.requireSignIn, onUploaded: () => loadFiles(isOwner) });
if (isConfigured) await loadFiles(isOwner);
