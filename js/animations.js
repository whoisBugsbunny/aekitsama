// Motion that needs JavaScript. The looks and timings are in css/animations.css.

import { getSquare, SQUARE_SIZE } from "./grid.js";

const TRAIL_MS = 80;
const RIPPLE_RADIUS = 5; // in squares
const RIPPLE_STEP_MS = 35;
const PORTRAIT_SHIFT = 12; // pixels
const TILT_DEGREES = 8;
const SCRAMBLE_LETTERS = "アイウエオカキクケコअआइईउऊकखगघ";

const portrait = document.getElementById("portrait");
const homePage = document.getElementById("home-page");
/** False when someone asked their device for less motion. */
export const canMove = !matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Gives each child its position as --index, so CSS can start them one after another. */
export function numberChildren(parent) {
	[...parent.children].forEach((child, index) => child.style.setProperty("--index", index));
}

function lightSquare(column, row) {
	const square = getSquare(column, row);
	if (!square) return;
	square.classList.add("is-lit");
	setTimeout(() => square.classList.remove("is-lit"), TRAIL_MS);
}

/** Lights rings of squares, each a little later than the one inside it. */
function rippleFrom(x, y) {
	const centerColumn = Math.floor(x / SQUARE_SIZE);
	const centerRow = Math.floor(y / SQUARE_SIZE);
	for (let row = -RIPPLE_RADIUS; row <= RIPPLE_RADIUS; row++) {
		for (let column = -RIPPLE_RADIUS; column <= RIPPLE_RADIUS; column++) {
			const distance = Math.round(Math.hypot(row, column));
			if (distance > RIPPLE_RADIUS) continue;
			setTimeout(() => lightSquare(centerColumn + column, centerRow + row), distance * RIPPLE_STEP_MS);
		}
	}
}

function playOnce(element, className) {
	element.classList.remove(className);
	void element.offsetWidth; // lets the browser restart the animation
	element.classList.add(className);
	element.addEventListener("animationend", () => element.classList.remove(className), { once: true });
}

function followPointer(event) {
	if (event.pointerType !== "mouse") return;
	if (!event.target.closest(".project-image, .contact, .intro")) {
		lightSquare(Math.floor(event.clientX / SQUARE_SIZE), Math.floor(event.clientY / SQUARE_SIZE));
	}
	portrait.style.setProperty("--shift-x", `${(event.clientX / innerWidth - 0.5) * -PORTRAIT_SHIFT}px`);
	portrait.style.setProperty("--shift-y", `${(event.clientY / innerHeight - 0.5) * -PORTRAIT_SHIFT}px`);
}

/** Shows random letters for a moment before settling on the real ones. */
export function scrambleText(elements) {
	if (!canMove) return;
	for (const element of elements) {
		element.dataset.letter ??= element.textContent;
		let steps = 6;
		clearInterval(element.scrambleTimer);
		element.scrambleTimer = setInterval(() => {
			steps -= 1;
			element.textContent = steps > 0 ? SCRAMBLE_LETTERS[Math.floor(Math.random() * SCRAMBLE_LETTERS.length)] : element.dataset.letter;
			if (steps === 0) clearInterval(element.scrambleTimer);
		}, 50);
	}
}

/** Slides each card in the first time it is scrolled into view. */
export function revealOnScroll(cards, scroller) {
	const observer = new IntersectionObserver((entries) => {
		for (const entry of entries) {
			if (!entry.isIntersecting) continue;
			entry.target.classList.add("is-visible");
			observer.unobserve(entry.target);
		}
	}, { root: scroller, threshold: 0.15 });
	cards.forEach((card) => observer.observe(card));
}

/** Tilts the images inside an area toward the mouse. */
export function tiltOnHover(area) {
	if (!canMove) return;
	area.addEventListener("pointermove", (event) => {
		if (event.pointerType !== "mouse") return;
		const box = area.getBoundingClientRect();
		area.style.setProperty("--tilt-y", `${((event.clientX - box.left) / box.width - 0.5) * TILT_DEGREES}deg`);
		area.style.setProperty("--tilt-x", `${((event.clientY - box.top) / box.height - 0.5) * -TILT_DEGREES}deg`);
	});
	area.addEventListener("pointerleave", () => {
		area.style.removeProperty("--tilt-x");
		area.style.removeProperty("--tilt-y");
	});
}

export function startAnimations() {
	document.querySelectorAll(".outline-name, .outline-name-side > div, .shutter-email").forEach(numberChildren);
	if (!canMove) return;

	playOnce(portrait, "is-starting");
	addEventListener("pointermove", followPointer, { passive: true });
	addEventListener("click", (event) => {
		if (event.detail === 0) return; // pressed with the keyboard, so there is no position
		rippleFrom(event.clientX, event.clientY);
		if (!homePage.inert) playOnce(portrait, "is-flickering");
	});
}
