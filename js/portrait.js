import { about } from "./data/about.js";

const LETTERS_NEEDED = 24000; // enough 6px letters to fill the 600px square
const portrait = document.getElementById("portrait");

export function startPortrait() {
	portrait.textContent = `${about} `.repeat(Math.ceil(LETTERS_NEEDED / about.length));
}
