// Several screenshots in one frame. They change by themselves, or with the arrows, dots, a click or a swipe.

import { canMove } from "./animations.js";

const AUTO_CHANGE_MS = 3500;
const SWIPE_DISTANCE = 40; // pixels

function createButton(className, label, onClick) {
	const button = document.createElement("button");
	button.className = className;
	button.setAttribute("aria-label", label);
	button.addEventListener("click", onClick);
	return button;
}

/** Fills the frame with the pictures at these addresses. Adds controls only when there are several. */
export function startSlideshow(frame, urls, title) {
	let current = 0;
	let timer;
	let isInView = false;

	const images = urls.map((_url, index) => {
		const image = document.createElement("img");
		image.alt = urls.length > 1 ? `${title}, screenshot ${index + 1} of ${urls.length}` : `Screenshot of ${title}`;
		return image;
	});
	const dots = urls.map((_url, index) => createButton("slide-dot", `Show screenshot ${index + 1}`, () => goTo(index)));

	/** The first picture loads at once, the others only when they are about to be needed. */
	function load(index) {
		if (!images[index].src) images[index].src = urls[index];
	}

	function show(index) {
		current = (index + urls.length) % urls.length;
		load(current);
		images.forEach((image, i) => image.classList.toggle("is-current", i === current));
		dots.forEach((dot, i) => dot.setAttribute("aria-current", i === current));
		frame.style.setProperty("--image", `url("${urls[current]}")`); // the blurred background
	}

	function loadNext() {
		load((current + 1) % urls.length);
	}

	function goTo(index) {
		show(index);
		loadNext();
		updateTimer(); // a full wait after every change
	}

	/** Runs only while the frame is on screen and the mouse or keyboard is not on it. */
	function updateTimer() {
		clearTimeout(timer);
		if (!canMove || !isInView || frame.matches(":hover, :focus-within")) return;
		timer = setTimeout(() => {
			const next = images[(current + 1) % urls.length];
			if (document.hidden || !next.complete) updateTimer(); // not now, try again later
			else goTo(current + 1);
		}, AUTO_CHANGE_MS);
	}

	frame.append(...images);
	show(0);
	if (urls.length === 1) return;

	new IntersectionObserver(([entry]) => {
		isInView = entry.isIntersecting;
		if (isInView) loadNext();
		updateTimer();
	}, { threshold: 0.5 }).observe(frame);
	for (const type of ["pointerenter", "pointerleave", "focusin", "focusout"]) {
		frame.addEventListener(type, () => setTimeout(updateTimer)); // after :hover and :focus have changed
	}
	images.forEach((image) => image.addEventListener("click", () => goTo(current + 1)));

	const dotRow = document.createElement("div");
	dotRow.className = "slide-dots";
	dotRow.append(...dots);

	const previous = createButton("slide-arrow slide-previous", "Previous screenshot", () => goTo(current - 1));
	const next = createButton("slide-arrow slide-next", "Next screenshot", () => goTo(current + 1));
	previous.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';
	next.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';
	frame.append(previous, next, dotRow);
	frame.classList.add("has-slides");

	let touchStart = 0;
	frame.addEventListener("touchstart", (event) => {
		touchStart = event.touches[0].clientX;
	}, { passive: true });
	frame.addEventListener("touchend", (event) => {
		const distance = event.changedTouches[0].clientX - touchStart;
		if (Math.abs(distance) > SWIPE_DISTANCE) goTo(current + (distance < 0 ? 1 : -1));
	});
}
