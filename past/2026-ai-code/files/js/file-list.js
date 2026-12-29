// The table of files: resumes from data/documents.js first, then uploaded files.

import { deleteFile, getFileUrl, updateFile } from "./api.js";
import { documents } from "../data/documents.js";
import { createFileIcon, createIcon, formatSize } from "./format.js";

const list = document.getElementById("file-list");
const template = document.getElementById("file-template");
const message = document.getElementById("list-message");

export function showListMessage(text) {
	message.textContent = text;
	message.classList.toggle("hidden", !text);
}

/** Opens the tab straight away, because browsers block tabs opened after waiting for the server. */
async function openUploadedFile(file) {
	const tab = window.open("", "_blank");
	try {
		const url = await getFileUrl(file.id, file.isOwn);
		if (tab) {
			tab.opener = null;
			tab.location.href = url;
		} else {
			location.href = url;
		}
	} catch (error) {
		tab?.close();
		showListMessage(error.message);
	}
}

function createAction(icon, label, isActive, action) {
	const button = document.createElement("button");
	button.className = `action action-${icon}`;
	button.classList.toggle("is-active", isActive);
	button.title = label;
	button.setAttribute("aria-label", label);
	button.append(createIcon(`fa-${icon}`));
	button.addEventListener("click", async () => {
		button.disabled = true;
		try {
			await action();
		} catch (error) {
			showListMessage(error.message);
		}
		button.disabled = false;
	});
	return button;
}

function createRow({ name, mimeType, size, date, starred, open, actions = [] }) {
	const row = template.content.cloneNode(true).firstElementChild;
	row.classList.toggle("is-starred", starred);
	row.querySelector(".cell-icon").append(createFileIcon(name, mimeType));
	row.querySelector(".cell-size").textContent = formatSize(size);
	row.querySelector(".cell-date").textContent = date;
	row.querySelector(".cell-actions").append(...actions);

	const nameButton = row.querySelector(".file-name");
	nameButton.textContent = name;
	nameButton.title = name;
	nameButton.addEventListener("click", open);
	return row;
}

function createDocumentRow(file) {
	return createRow({ ...file, open: () => window.open(`/past/lost.html?${file.name}`, "_blank", "noopener") });
}

function createUploadRow(file, reload) {
	const change = (changes) => async () => {
		await updateFile(file.id, changes);
		await reload();
	};
	const actions = !file.isOwn ? [] : [
		createAction("star", file.starred ? "Remove star" : "Add star", file.starred, change({ starred: !file.starred })),
		createAction("globe", file.is_public ? "Public: click to make private" : "Private: click to share", file.is_public, change({ isPublic: !file.is_public })),
		createAction("trash", "Delete", false, async () => {
			if (!confirm(`Delete "${file.name}"? This cannot be undone.`)) return;
			await deleteFile(file.id);
			await reload();
		}),
	];

	return createRow({
		name: file.name,
		mimeType: file.mime_type,
		size: file.size_bytes,
		date: file.created_at.slice(0, 10),
		starred: file.starred,
		open: () => openUploadedFile(file),
		actions,
	});
}

/** reload: called after a file is changed or deleted. */
export function renderFiles(uploads, reload) {
	list.replaceChildren(
		...documents.map(createDocumentRow),
		...uploads.map((file) => createUploadRow(file, reload)),
	);
}
