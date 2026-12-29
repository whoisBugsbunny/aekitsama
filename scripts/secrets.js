// Keeps track of the ten secrets and stamps the card on the last page.

import { config } from "./config.js";
import { appear, write } from "./motion.js";
import { say } from "./subtitles.js";

const card = document.getElementById("stamps");
const flash = document.getElementById("stamp-flash");
const announcer = document.getElementById("announcer");
const count = document.getElementById("secret-count");
const found = new Set(JSON.parse(localStorage.getItem("secrets") ?? "[]"));

function updateCard() {
	for (const item of card.children) item.classList.toggle("is-found", found.has(item.dataset.secret));
	document.getElementById("found").textContent = found.size;
	if (found.size > 0) appear(count);
	count.innerHTML = `<span class="wide">Secrets </span>${found.size}/${card.children.length}`;
}

export const isFound = (secret) => found.has(secret);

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
	if (found.size === card.children.length) setTimeout(() => say("All ten. You are officially more curious than most recruiters.", 6), 2500);
}

// Hints can name a setting, such as {shadowWaits}
for (const clue of card.querySelectorAll("[data-hint]")) {
	clue.dataset.hint = clue.dataset.hint.replace(/\{(\w+)\}/g, (_match, name) => config[name]);
}

// The clue is a riddle. Pressing it shows a plain hint, pressing again brings the riddle back.
card.addEventListener("click", (event) => {
	const clue = event.target.closest("button");
	if (!clue) return;
	const text = clue.querySelector(":scope > span");
	const now = text.dataset.text ?? text.textContent;
	write(text, clue.dataset.hint);
	clue.dataset.hint = now;
	clue.classList.toggle("is-hint");
});

updateCard();
