// Shows the chosen file in place of the terminal.

import { getFileKind } from "./format.js";

const TEXT_LIMIT = 5000;
const terminal = document.getElementById("terminal");
const preview = document.getElementById("preview");
const content = document.getElementById("preview-content");
let currentUrl;

function createMedia(tag, url) {
	const element = document.createElement(tag);
	element.src = url;
	if (tag === "audio" || tag === "video") element.controls = true;
	if (tag === "img") element.alt = "Preview of the chosen file";
	if (tag === "iframe") element.title = "Preview of the chosen file";
	return element;
}

async function createPreview(file, url) {
	switch (getFileKind(file.name, file.type)) {
		case "image": return createMedia("img", url);
		case "audio": return createMedia("audio", url);
		case "video": return createMedia("video", url);
		case "pdf": return createMedia("iframe", url);
		case "txt":
		case "csv": {
			const text = await file.slice(0, TEXT_LIMIT).text();
			const block = document.createElement("pre");
			block.textContent = file.size > TEXT_LIMIT ? `${text}...` : text;
			return block;
		}
		default: return createMedia("img", "/past/2026-ai-code/images/noPreview.png");
	}
}

export function closePreview() {
	URL.revokeObjectURL(currentUrl);
	content.replaceChildren();
	preview.classList.add("hidden");
	terminal.classList.remove("hidden");
}

export async function showPreview(file) {
	closePreview();
	currentUrl = URL.createObjectURL(file);
	content.replaceChildren(await createPreview(file, currentUrl));
	terminal.classList.add("hidden");
	preview.classList.remove("hidden");
}

document.getElementById("preview-close").addEventListener("click", closePreview);
