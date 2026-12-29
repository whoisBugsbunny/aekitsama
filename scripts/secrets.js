// Keeps track of the eight secrets and stamps the card on the last page.

import { say } from "./subtitles.js";

const card = document.getElementById("stamps");
const flash = document.getElementById("stamp-flash");
const announcer = document.getElementById("announcer");
const found = new Set(JSON.parse(localStorage.getItem("secrets") ?? "[]"));

function updateCard() {
	for (const item of card.children) item.classList.toggle("is-found", found.has(item.dataset.secret));
	document.getElementById("found").textContent = found.size;
}

/** Call this every time a secret happens. The stamp only lands the first time. */
export function reveal(secret, line, seconds) {
	if (line) say(line, seconds);
	if (found.has(secret)) return;
	found.add(secret);
	localStorage.setItem("secrets", JSON.stringify([...found]));
	updateCard();

	flash.textContent = card.querySelector(`[data-secret="${secret}"] b`).textContent;
	flash.classList.remove("is-on");
	void flash.offsetWidth; // lets the animation start again
	flash.classList.add("is-on");
	announcer.textContent = `Secret found. ${found.size} of ${card.children.length}.`;
	if (found.size === card.children.length) setTimeout(() => say("All eight. You are officially more curious than most recruiters.", 6), 2500);
}

updateCard();
