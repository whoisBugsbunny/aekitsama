// The upload box: choose or drop files, preview the first one, then upload them.

import { isConfigured, uploadFile } from "./api.js";
import { createFileIcon, formatSize } from "./format.js";
import { closePreview, showPreview } from "./preview.js";

const MAX_SIZE = 10 * 1024 * 1024; // the server has the same limit
const box = document.getElementById("upload");
const input = document.getElementById("file-input");
const summary = document.getElementById("upload-summary");
const uploadButton = document.getElementById("upload-button");
const publicBox = document.getElementById("make-public");
const progress = document.getElementById("upload-progress");
const status = document.getElementById("upload-status");
const emptySummary = [...summary.childNodes];

let chosen = [];

function setChosen(files) {
	chosen = files;
	uploadButton.disabled = !isConfigured || files.length === 0;
	if (files.length === 0) {
		input.value = "";
		summary.replaceChildren(...emptySummary);
		closePreview();
		return;
	}
	const text = document.createElement("p");
	const totalSize = files.reduce((total, file) => total + file.size, 0);
	text.textContent = `${files.length === 1 ? files[0].name : `${files.length} files`} (${formatSize(totalSize)})`;
	summary.replaceChildren(createFileIcon(files[0].name, files[0].type), text);
	showPreview(files[0]);
}

function chooseFiles(fileList) {
	const files = [...fileList];
	if (files.length === 0) return; // the file picker was cancelled
	const problem = files.find((file) => file.size > MAX_SIZE || file.size === 0);
	if (problem) {
		setChosen([]);
		status.textContent = `"${problem.name}" is ${problem.size === 0 ? "empty" : "larger than 10 MB"}.`;
		return;
	}
	status.textContent = isConfigured ? "" : "Preview only: uploads are not set up yet.";
	setChosen(files);
}

async function uploadChosen(onUploaded) {
	box.classList.add("is-uploading");
	uploadButton.disabled = true;
	const waiting = [...chosen];
	try {
		while (waiting.length > 0) {
			const file = waiting[0];
			status.textContent = `Uploading ${file.name}...`;
			await uploadFile(file, publicBox.checked, (part) => { progress.value = part; });
			waiting.shift();
		}
		status.textContent = "Uploaded.";
	} catch (error) {
		status.textContent = error.message;
	}
	box.classList.remove("is-uploading");
	progress.value = 0;
	if (waiting.length < chosen.length) await onUploaded();
	setChosen(waiting); // files that did not upload stay chosen, ready to retry
}

/** requireSignIn: resolves to true once the user is signed in. onUploaded: refreshes the list. */
export function startUpload({ requireSignIn, onUploaded }) {
	input.addEventListener("change", () => chooseFiles(input.files));

	uploadButton.addEventListener("click", async () => {
		if (await requireSignIn()) await uploadChosen(onUploaded);
	});

	for (const type of ["dragenter", "dragover"]) {
		box.addEventListener(type, (event) => {
			event.preventDefault();
			box.classList.add("is-dropping");
		});
	}
	for (const type of ["dragleave", "drop"]) {
		box.addEventListener(type, () => box.classList.remove("is-dropping"));
	}
	box.addEventListener("drop", (event) => {
		event.preventDefault();
		if (!box.classList.contains("is-uploading")) chooseFiles(event.dataTransfer.files);
	});
}
