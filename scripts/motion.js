// Nothing on this site should simply appear. These helpers let texts write themselves,
// let things pop in and out, and bring each part of the page in when you reach it.

import { config } from "./config.js";

export const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SOFT = "cubic-bezier(0.22, 1, 0.36, 1)";
const BOUNCE = "cubic-bezier(0.3, 1.5, 0.5, 1)";

/** Lets an element grow or shrink to its new height instead of jumping. */
function easeHeight(element, before) {
	const after = element.offsetHeight;
	if (before === after || before === 0) return;
	element.animate([{ height: `${before}px`, overflow: "clip" }, { height: `${after}px`, overflow: "clip" }], { duration: 300, easing: SOFT });
}

/** Replaces a text word by word, like someone is saying it. */
export function write(element, text) {
	if (element.dataset.text === text) return;
	element.dataset.text = text;
	const isWaiting = element.dataset.enter && !element.classList.contains("is-seen"); // nobody has seen it yet
	if (isCalm || isWaiting) {
		element.textContent = text;
		return;
	}
	const before = element.offsetHeight;
	const words = text.split(" ").map((word) => {
		const span = document.createElement("span");
		span.className = "said";
		span.textContent = word;
		return span;
	});
	element.replaceChildren(...words.flatMap((word, index) => (index ? [" ", word] : [word])));
	easeHeight(element, before);
	const delay = Math.min(config.wordEvery * 1000, 900 / words.length); // long texts talk faster
	words.forEach((word, index) => {
		word.animate([{ opacity: 0, transform: "translateY(0.6em)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: index * delay, easing: SOFT, fill: "backwards" });
	});
}

/** Shows a hidden element with a small bounce. */
export function appear(element, delay = 0) {
	if (!element.hidden) return;
	element.hidden = false;
	if (isCalm) return;
	element.animate([{ opacity: 0, transform: "translateY(18px) scale(0.9)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: delay * 1000, easing: BOUNCE, fill: "backwards" });
}

/** Hides an element after it has left. */
export async function vanish(element) {
	if (element.hidden) return;
	if (!isCalm) await element.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(0.92)" }], { duration: 160, easing: "ease-in" }).finished;
	element.hidden = true;
}

/** Changes the whole page at once, with the old one sliding away. "how" is a name in base.css. */
export function changePage(how, change) {
	if (!document.startViewTransition || isCalm) {
		change();
		return;
	}
	document.documentElement.dataset.change = how;
	document.startViewTransition(change).finished.finally(() => { delete document.documentElement.dataset.change; });
}

// Which parts come in, and how. The styles are in motion.css.
const ENTRANCES = {
	stamp: ".chapter-title ruby, .interlude h2, .sky h2, .extras > h3, .last h2",
	unroll: ".chapter > .narration, .demo .narration, .interlude .narration, .sky .narration",
	rise: ".chapter-number, .chapter-note, .story .inner > :not(ul), .story li, #chess-story, #chess-readout, .sky-text > p:not(.narration), .mail, .links li, .stamp-card > :not(ol), .stamp-card li, .colophon > *, .demo .readout, .choices fieldset",
	slide: ".caption",
	shake: ".sfx span",
	open: ".board",
	fade: ".demo svg",
};

export function startEntrances() {
	if (isCalm) return;
	const seen = new IntersectionObserver((entries) => {
		for (const { target, isIntersecting } of entries) {
			if (!isIntersecting) continue;
			target.classList.add("is-seen");
			seen.unobserve(target);
			setTimeout(() => { delete target.dataset.enter; }, 2200); // from now on only its own transitions count
		}
	}, { rootMargin: "0px 0px -10% 0px" });

	for (const [how, selector] of Object.entries(ENTRANCES)) {
		const inOrder = new Map(); // things with the same parent follow each other
		for (const element of document.querySelectorAll(selector)) {
			const place = inOrder.get(element.parentElement) ?? 0;
			inOrder.set(element.parentElement, place + 1);
			element.dataset.enter = how;
			element.style.setProperty("--order", place);
			seen.observe(element);
		}
	}
}
