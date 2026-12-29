// Switches the decorative text between Japanese and Hindi (see [data-text] in base.css).

import { scrambleText } from "./animations.js";

const button = document.getElementById("language-toggle");
const root = document.documentElement;

function setLanguage(language) {
	root.dataset.language = language;
	button.textContent = language === "jp" ? "अ" : "あ"; // the button shows the other language
}

export function startLanguage() {
	setLanguage("jp");
	button.addEventListener("click", () => {
		setLanguage(root.dataset.language === "jp" ? "hi" : "jp");
		scrambleText(document.querySelectorAll(`[data-text="${root.dataset.language}"] > span:not(:empty), span[data-text="${root.dataset.language}"]`));
	});
}
