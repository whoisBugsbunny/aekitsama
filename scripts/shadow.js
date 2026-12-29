// Shadow possession. Stand still, and a ninja appears at the edge of the screen. His shadow crawls
// over the ground until it joins the shadow of the mouse. From then on the mouse copies his moves.
// Moving in time saves you.

import { config } from "./config.js";
import { isCalm } from "./motion.js";
import { reveal } from "./secrets.js";
import { say } from "./subtitles.js";

const NINJA_WIDTH = 104;
const RESIST = 7; // pixels a caught mouse can still pull
const root = document.documentElement;

// A crouching figure with a spiky ponytail and his hands together. Drawn looking to the right.
const BODY = `
	<path d="M38 34 L20 27 L30 26 L19 15 L32 20 L30 6 L39 17 L46 7 L47 20 Z" />
	<ellipse cx="50" cy="31" rx="12.5" ry="13.5" /><path d="M59 26 L64 32 L60 36Z" />
	<path d="M40 43 C32 50 29 62 31 76 L56 78 C60 66 60 54 57 44 Z" />
	<path d="M44 50 C52 60 60 62 70 58 L78 52 L82 57 L74 66 C60 74 46 68 39 58 Z" />
	<path d="M75 58 V42 L79 40 L80 50 L84 42 L87 44 L83 58 Z" />
	<path d="M34 72 C46 68 58 66 70 72 L74 98 L86 100 V105 H62 L60 82 L50 86 Z" />
	<path d="M32 70 L52 84 L40 100 L14 101 L4 96 L6 105 H48 L60 92 L54 76 Z" />`;
const DETAILS = `<path class="seam" d="M37 50 L43 74 M50 47 L53 73 M41 47 L46 52 L52 46" />`;
const NINJA = `<svg viewBox="-4 0 100 112"><g class="outline">${BODY}</g>${BODY}${DETAILS}</svg>`;
const POINTER = `<svg viewBox="0 0 24 34"><path d="M2 2 V27 L8.5 21.5 L12.8 31.5 L17 29.7 L12.8 20 H21 Z" /></svg>`;

function build() {
	const stage = document.createElement("div");
	stage.className = "possession";
	stage.setAttribute("aria-hidden", "true");
	stage.innerHTML = `
		<svg class="trail"><path class="trail-edge" /><path class="trail-ink" /></svg>
		<div class="ninja"><p class="narration" lang="ja">影真似の術</p>${NINJA}</div>
		`;
	// The mouse has a shadow all the time. That is what the ninja is after.
	const mouse = document.createElement("div");
	mouse.className = "victim";
	mouse.setAttribute("aria-hidden", "true");
	mouse.innerHTML = `<i></i>${POINTER}`;
	document.body.append(stage, mouse);
	return [stage, mouse];
}

/** The way along the ground: first under the ninja, then in bends across the page, like spilled ink. */
function findWay([x1, y1], [x2, y2]) {
	const [w, h] = [x2 - x1, y2 - y1];
	const points = [[0, 0], [0.24, 0.0], [0.36, 0.2], [0.3, 0.42], [0.52, 0.52], [0.74, 0.62], [0.7, 0.84], [0.9, 0.94], [1, 1]]
		.map(([a, b]) => [x1 + w * a, y1 + h * b]);
	let way = `M${points[0]}`;
	for (let i = 1; i < points.length - 1; i++) {
		const [x, y] = points[i];
		const [nextX, nextY] = points[i + 1];
		way += ` Q${x} ${y} ${(x + nextX) / 2} ${(y + nextY) / 2}`;
	}
	return `${way} L${points.at(-1)}`;
}

export function startShadow() {
	if (isCalm) return;
	const [stage, victim] = build();
	const ninja = stage.querySelector(".ninja");
	const trail = stage.querySelectorAll(".trail path");
	let state = "waiting"; // then "creeping", then "caught", and at the end "done"
	let timer;
	let x = innerWidth / 2;
	let y = innerHeight / 2;
	let animations = [];

	const seconds = (time) => new Promise((resolve) => { timer = setTimeout(resolve, time * 1000); });

	function wait() {
		clearTimeout(timer);
		state = "waiting";
		timer = setTimeout(creep, config.shadowWaits * 1000);
	}

	/** Pulls the shadow back to where it came from. */
	function retreat() {
		const length = trail[0].getTotalLength();
		for (const line of trail) {
			const now = getComputedStyle(line).strokeDashoffset;
			line.getAnimations().forEach((animation) => animation.cancel());
			line.animate([{ strokeDashoffset: now }, { strokeDashoffset: length }], { duration: 380, easing: "ease-in", fill: "forwards" });
		}
		animations.forEach((animation) => animation.cancel());
		animations = [];
		root.classList.remove("is-caught");
		victim.classList.remove("is-hunted");
		setTimeout(() => { if (state !== "creeping" && state !== "caught") stage.classList.remove("is-on"); }, 330);
	}

	async function creep() {
		if (document.hidden || document.querySelector("dialog[open], .is-tiny")) return wait();
		state = "creeping";
		const isLeft = x > innerWidth / 2; // he keeps his distance
		const feet = [isLeft ? 78 : innerWidth - 78, innerHeight - 12];
		ninja.style.left = `${feet[0] - NINJA_WIDTH / 2}px`;
		stage.classList.toggle("is-right", !isLeft);
		victim.style.translate = `${x}px ${y}px`;
		stage.classList.add("is-on");
		victim.classList.add("is-hunted", "is-there");

		const way = findWay(feet, [x + 5, y + 27]);
		for (const line of trail) {
			line.setAttribute("d", way);
			line.getAnimations().forEach((animation) => animation.cancel());
			const length = line.getTotalLength();
			line.style.strokeDasharray = `${length} ${length}`;
			line.style.strokeDashoffset = length;
			// It feels its way first, then rushes at you
			line.animate([
				{ strokeDashoffset: length, easing: "ease-in-out" },
				{ strokeDashoffset: length * 0.62, offset: 0.5, easing: "ease-in-out" },
				{ strokeDashoffset: length * 0.5, offset: 0.72, easing: "cubic-bezier(0.7, 0, 0.9, 0.6)" },
				{ strokeDashoffset: 0 },
			], { duration: config.shadowCreeps * 1000, delay: 500, fill: "forwards" });
		}
		await seconds(config.shadowCreeps + 0.5);
		catchMouse();
	}

	async function catchMouse() {
		state = "caught";
		root.classList.add("is-caught");
		reveal("shadow", "Shadow possession, success.", 2.2);
		await seconds(0.7);

		// He moves, and the mouse has to do the same
		const dance = [
			{ transform: "none" }, { transform: "translateX(34px) rotate(7deg)", offset: 0.16 }, { transform: "translateX(34px) rotate(7deg)", offset: 0.24 },
			{ transform: "translateX(-26px) rotate(-9deg)", offset: 0.44 }, { transform: "translateX(-26px) rotate(-9deg)", offset: 0.52 },
			{ transform: "translateY(-30px)", offset: 0.66 }, { transform: "none", offset: 0.76 }, { transform: "translateY(-30px)", offset: 0.88 }, { transform: "none" },
		];
		const timing = { duration: config.shadowHolds * 1000, easing: "ease-in-out" };
		animations = [ninja.querySelector("svg").animate(dance, timing), victim.querySelector("svg").animate(dance, timing)];
		await seconds(config.shadowHolds);

		say("Out of chakra. What a drag.", 2.6);
		state = config.shadowOncePerVisit ? "done" : "waiting";
		retreat();
		if (state === "waiting") wait();
	}

	function move(event) {
		const isMouse = event.clientX !== undefined;
		if (state === "caught") {
			if (!isMouse) return;
			// He can pull, but not get away
			const [dx, dy] = [event.clientX - x, event.clientY - y];
			const far = Math.hypot(dx, dy) || 1;
			const pull = Math.min(far / 12, RESIST);
			victim.style.translate = `${x + (dx / far) * pull}px ${y + (dy / far) * pull}px`;
			return;
		}
		if (isMouse) {
			[x, y] = [event.clientX, event.clientY];
			victim.style.translate = `${x}px ${y}px`;
			victim.classList.toggle("is-there", event.pointerType === "mouse");
		}
		if (state === "done") return;
		if (state === "creeping") {
			say("Dodged. He hates that.", 2);
			state = "waiting";
			retreat();
		}
		wait();
	}
	root.addEventListener("pointerleave", () => victim.classList.remove("is-there"));
	for (const type of ["pointermove", "pointerdown", "keydown", "scroll"]) addEventListener(type, move, { passive: true });
	wait();
}
