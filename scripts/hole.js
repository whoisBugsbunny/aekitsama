// Falling into the rabbit hole and climbing out again.
// The hole opens where the bunny was pressed, and closes at the same place.

import { config } from "./config.js";

const hole = document.getElementById("hole");
const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FALL = "cubic-bezier(0.7, 0, 0.2, 1)";
let spot = "50vw 50vh";
let isClosing = false;

// Start at the title, not with a frame around the first link
const title = hole.querySelector("h2");
title.tabIndex = -1;
title.autofocus = true;

const circle = (size) => ({ clipPath: `circle(${size} at ${spot})` });
const getItems = () => [...hole.querySelectorAll("h2, p, li, form")];

export function openHole(x, y) {
	spot = `${x}px ${y}px`;
	hole.style.setProperty("--x", `${x}px`);
	hole.style.setProperty("--y", `${y}px`);
	hole.showModal();
	hole.scrollTop = 0;
	if (isCalm) return;

	const time = config.holeOpens * 1000;
	hole.animate([circle("0px"), circle("150vmax")], { duration: time, easing: FALL });
	// Rings rush past while you fall
	hole.animate([{ transform: "scale(0.55)", opacity: 1 }, { transform: "scale(5)", opacity: 0 }], { duration: time * 1.7, easing: "cubic-bezier(0.5, 0, 0.7, 1)", pseudoElement: "::before" });
	// Then things land one after the other, the bunny last
	getItems().forEach((item, index) => {
		item.animate([{ opacity: 0, transform: "translateY(-90px)" }, { opacity: 1, transform: "none" }], { duration: 520, delay: time * 0.55 + index * 45, easing: "cubic-bezier(0.2, 1.3, 0.4, 1)", fill: "backwards" });
	});
	hole.querySelector(".hole-bunny")?.animate([
		{ transform: "translateY(-90vh) rotate(-50deg)", easing: "cubic-bezier(0.5, 0, 0.9, 0.6)" },
		{ transform: "none", offset: 0.6 },
		{ transform: "translateY(-34px) rotate(5deg)", offset: 0.76 },
		{ transform: "none" },
	], { duration: 1000, delay: time * 0.7, fill: "backwards" });
}

async function closeHole() {
	if (isClosing || !hole.open) return;
	isClosing = true;
	if (!isCalm) {
		const time = config.holeCloses * 1000;
		for (const item of getItems()) item.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-60px)" }], { duration: time * 0.7, easing: "ease-in", fill: "forwards" });
		const closing = hole.animate([circle("150vmax"), circle("0px")], { duration: time, easing: "cubic-bezier(0.6, 0, 0.3, 1)", fill: "forwards" });
		await closing.finished;
	}
	hole.close();
	hole.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
	isClosing = false;
}

// The button and the Escape key both climb out the slow way
hole.querySelector("form").addEventListener("submit", (event) => {
	event.preventDefault();
	closeHole();
});
hole.addEventListener("cancel", (event) => {
	event.preventDefault();
	closeHole();
});
