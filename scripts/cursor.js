// The mouse pointer as a manga artist's pen. The browser moves it itself, so it costs nothing.
// Choose the style in config.js with customCursor.

import { config } from "./config.js";

const SIZE = 34;
const INK = "#111014";
const RED = "#e4312b";

// Each drawing has its tip in the top left corner, at 3, 3
const drawings = {
	/** A dip pen with a metal nib, a red collar and a black holder. */
	pen(isPress) {
		const shape = `
			<path d="M0 0 C2.6 6.5 5.6 10 5.6 15 L4.2 20.5 H-4.2 L-5.6 15 C-5.6 10 -2.6 6.5 0 0Z" fill="${isPress ? RED : "#fff"}" />
			<path d="M-4.6 20.5 H4.6 V24.5 H-4.6Z" fill="${isPress ? INK : RED}" />
			<path d="M-4.2 24.5 H4.2 L3.4 36 C3.2 39 -3.2 39 -3.4 36Z" fill="${INK}" />`;
		return `<g transform="translate(3 3) rotate(-45)" stroke-linejoin="round">
			<g stroke="#fff" stroke-width="5">${shape}</g><g stroke="${INK}" stroke-width="1.7">${shape}</g>
			<path d="M0 4 V12.5" stroke="${INK}" stroke-width="1.3" /><circle cy="13.6" r="1.7" fill="${INK}" /></g>`;
	},
	/** The usual arrow, in ink. */
	arrow(isPress) {
		return `<path d="M3 3 V26 L8.8 20.8 L12.8 30 L17.4 28 L13.4 19.2 H21Z" fill="${isPress ? RED : INK}" stroke="#fff" stroke-width="2.2" stroke-linejoin="round" />`;
	},
};
// Where the shadow of each one falls, seen from the tip
const shadows = { pen: [17, 33], arrow: [7, 26] };

const style = Object.hasOwn(drawings, config.customCursor) ? config.customCursor : null;
const HELP = `<circle cx="26" cy="9" r="7" fill="${RED}" stroke="#fff" stroke-width="1.5" /><path d="M23.8 7.4 C23.8 4.6 28.4 4.6 28.4 7.3 C28.4 9 26.1 8.9 26.1 10.8 M26.1 13 V13.2" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" />`;

const wrap = (inside) => `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">${inside}</svg>`;
const asCursor = (inside, fallback) => `url("data:image/svg+xml,${encodeURIComponent(wrap(inside))}") 3 3, ${fallback}`;

/** The pointer as a normal picture, for the moment when the ninja has it. */
export const pointerDrawing = wrap(drawings[style ?? "arrow"](false));
/** The middle of its shadow, seen from the tip. */
export const shadowSpot = shadows[style ?? "arrow"];

export function startCursor() {
	const root = document.documentElement;
	root.style.setProperty("--shadow-x", `${shadowSpot[0]}px`);
	root.style.setProperty("--shadow-y", `${shadowSpot[1]}px`);
	root.classList.toggle("no-cursor-shadow", !config.showCursorShadow);
	if (!style) return;
	root.style.setProperty("--cursor", asCursor(drawings[style](false), "auto"));
	root.style.setProperty("--cursor-press", asCursor(drawings[style](true), "pointer"));
	root.style.setProperty("--cursor-help", asCursor(drawings[style](false) + HELP, "help"));
	root.classList.add("has-cursor");
}
