// All talking to the backend happens here.

import { config } from "./config.js";

const SUPABASE_LIBRARY = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/+esm";

export const isConfigured = config.projectCode.length === 32;

let clientPromise;
/** Loads the sign-in library once, the first time it is needed. */
function getClient() {
	clientPromise ??= import(SUPABASE_LIBRARY).then(({ createClient }) => createClient(config.supabaseUrl, config.supabaseKey));
	return clientPromise;
}

async function getSession() {
	const { data, error } = await (await getClient()).auth.getSession();
	if (error) throw error;
	return data.session;
}

async function request(path, { method = "GET", body, signedIn = true } = {}) {
	const headers = { "X-Project-Code": config.projectCode };
	if (body) headers["Content-Type"] = "application/json";
	if (signedIn) {
		const session = await getSession();
		if (!session) throw new Error("Please sign in first.");
		headers.Authorization = `Bearer ${session.access_token}`;
	}

	let response;
	try {
		response = await fetch(config.apiUrl + path, { method, headers, body: body && JSON.stringify(body) });
	} catch {
		throw new Error("Could not reach the server. It may be waking up, so try again in a minute.");
	}
	if (response.status === 204) return null;
	const result = await response.json().catch(() => ({}));
	if (!response.ok) throw new Error(result.error ?? `Request failed (${response.status})`);
	return result;
}

/** Sends the bytes to storage. XMLHttpRequest is used because fetch cannot report upload progress. */
function sendBytes(url, file, onProgress) {
	return new Promise((resolve, reject) => {
		const upload = new XMLHttpRequest();
		upload.open("PUT", url);
		upload.setRequestHeader("Content-Type", file.type || "application/octet-stream");
		upload.upload.onprogress = (event) => onProgress(event.loaded / event.total);
		upload.onload = () => (upload.status < 300 ? resolve() : reject(new Error(`Upload failed (${upload.status})`)));
		upload.onerror = () => reject(new Error("Upload failed. Check your connection."));
		upload.send(file);
	});
}

export async function isSignedIn() {
	return Boolean(await getSession());
}

export async function signIn(email, password) {
	const { error } = await (await getClient()).auth.signInWithPassword({ email, password });
	if (error) throw error;
}

export async function signOut() {
	await (await getClient()).auth.signOut({ scope: "local" });
}

export async function listPublicFiles() {
	return (await request("/api/files/public", { signedIn: false })).files;
}

export async function listOwnFiles() {
	return (await request("/api/files")).files;
}

export async function uploadFile(file, isPublic, onProgress) {
	const { file: record, uploadUrl } = await request("/api/files", {
		method: "POST",
		body: { name: file.name, size: file.size, mimeType: file.type, isPublic },
	});
	await sendBytes(uploadUrl, file, onProgress);
	await request(`/api/files/${record.id}/complete`, { method: "POST" });
}

/** changes: { starred?, isPublic?, name? } */
export function updateFile(id, changes) {
	return request(`/api/files/${id}`, { method: "PATCH", body: changes });
}

export function deleteFile(id) {
	return request(`/api/files/${id}`, { method: "DELETE" });
}

export async function getFileUrl(id, isOwn) {
	const path = isOwn ? `/api/files/${id}/url` : `/api/files/public/${id}/url`;
	return (await request(path, { signedIn: isOwn })).url;
}
