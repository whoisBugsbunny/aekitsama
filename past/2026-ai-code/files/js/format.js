// Small helpers shared by the file list and the upload box.

const icons = {
	pdf: "fa-file-pdf",
	doc: "fa-file-word",
	docx: "fa-file-word",
	xls: "fa-file-excel",
	xlsx: "fa-file-excel",
	csv: "fa-file-csv",
	zip: "fa-file-zipper",
	ppt: "fa-file-powerpoint",
	pptx: "fa-file-powerpoint",
	txt: "fa-file-lines",
	image: "fa-file-image",
	audio: "fa-file-audio",
	video: "fa-file-video",
};

/** "image", "audio" or "video" when the browser knows it, otherwise the file extension. */
export function getFileKind(name, mimeType = "") {
	const group = mimeType.split("/")[0];
	return ["image", "audio", "video"].includes(group) ? group : name.split(".").pop().toLowerCase();
}

export function createIcon(name) {
	const icon = document.createElement("i");
	icon.className = `fa-solid ${name}`;
	return icon;
}

export function createFileIcon(name, mimeType) {
	return createIcon(icons[getFileKind(name, mimeType)] ?? "fa-file-circle-question");
}

export function formatSize(bytes) {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
	return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
