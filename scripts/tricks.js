// The smaller secrets: the rabbit, the shadow and something green.

import { lookAt, peekingBunny, standingBunny } from "./bunny.js";
import { reveal } from "./secrets.js";
import { say } from "./subtitles.js";
import { galvan } from "./galvan.js";
import { config } from "./config.js";
import { openHole } from "./hole.js";

/* ---------- The rabbit looks over the edge of a panel. He runs away twice. ---------- */

const MENU_HEIGHT = 60;

export function startRabbit() {
	const hole = document.getElementById("hole");
	const places = [...document.querySelectorAll(".spread .panel, .strips .panel")];
	const rabbit = document.createElement("button");
	rabbit.className = "rabbit";
	rabbit.innerHTML = peekingBunny;
	rabbit.setAttribute("aria-label", "A rabbit");
	let place = null;
	let escapes = 0;

	function hide() {
		rabbit.classList.remove("is-up");
	}

	function moveTo(panel) {
		place = panel;
		// A panel cuts off everything outside its shape, so he stands behind it, in the parent
		rabbit.style.left = `${panel.offsetLeft + panel.offsetWidth * (0.2 + Math.random() * 0.5)}px`;
		rabbit.style.top = `${panel.offsetTop + 2}px`;
		panel.parentElement.append(rabbit);
		setTimeout(() => {
			const { top } = rabbit.getBoundingClientRect();
			if (top > MENU_HEIGHT && top < innerHeight) rabbit.classList.add("is-up");
			else place = null; // the reader has already moved on
		}, 900);
	}

	const observer = new IntersectionObserver((entries) => {
		for (const { target, isIntersecting } of entries) {
			const top = target.getBoundingClientRect().top;
			const isInSight = top > MENU_HEIGHT + 80 && top < innerHeight * 0.85;
			if (isIntersecting && isInSight && !place && Math.random() < config.bunnyShowsUp) moveTo(target);
			else if (!isIntersecting && target === place) { hide(); place = null; }
		}
	}, { threshold: [0, 0.2, 0.4] });
	places.forEach((panel) => observer.observe(panel));

	// He ducks before he ends up behind the menu
	new IntersectionObserver(([entry]) => {
		if (!entry.isIntersecting && entry.boundingClientRect.top < innerHeight / 2 && rabbit.classList.contains("is-up")) {
			hide();
			place = null;
		}
	}, { rootMargin: `-${MENU_HEIGHT}px 0px 0px`, threshold: 0.9 }).observe(rabbit);

	const run = () => {
		if (!rabbit.classList.contains("is-up")) return;
		escapes += 1;
		hide();
		say(escapes === 1 ? "Was that a rabbit?" : "It was a rabbit.", 2);
		const next = places.filter((panel) => {
			const { top } = panel.getBoundingClientRect();
			return panel !== place && top > MENU_HEIGHT + 80 && top < innerHeight * 1.4;
		});
		setTimeout(() => moveTo(next[Math.floor(Math.random() * next.length)] ?? place), 700);
	};
	rabbit.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse" && escapes < config.bunnyEscapes) run(); });
	rabbit.addEventListener("click", () => {
		if (escapes < config.bunnyEscapes) run();
		else {
			const box = rabbit.getBoundingClientRect();
			hide(); // he jumps in first
			setTimeout(() => openHole(box.left + box.width / 2, box.bottom), 220);
			reveal("rabbit");
		}
	});
	// He watches the mouse, on the edge and down in his hole
	const host = document.getElementById("hole-bunny");
	host.innerHTML = standingBunny;
	addEventListener("pointermove", (event) => {
		if (hole.open) lookAt(host.firstElementChild, event.clientX, event.clientY);
		else if (rabbit.classList.contains("is-up")) lookAt(rabbit.firstElementChild, event.clientX, event.clientY);
	}, { passive: true });
	hole.addEventListener("close", () => { escapes = 0; place = null; });
}

/* ---------- Stand still, and a shadow comes for the mouse. See config.js for how long. ---------- */

export function startShadow() {
	if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	const shadow = document.getElementById("shadow");
	shadow.style.setProperty("--creeps", `${config.shadowCreeps}s`);
	let timer;
	let isDone = false;
	let x = innerWidth / 2;
	let y = innerHeight / 2;

	function reach() {
		if (document.hidden || document.querySelector("dialog[open]")) return wait();
		const from = x < innerWidth / 2 ? innerWidth * 0.75 : innerWidth * 0.25;
		const length = Math.hypot(x - from, innerHeight - y);
		shadow.style.setProperty("--from", `${from - 65}px`);
		shadow.style.setProperty("--angle", `${Math.atan2(x - from, innerHeight - y)}rad`);
		shadow.style.setProperty("--reach", length / 1000);
		shadow.classList.add("is-out");
		timer = setTimeout(() => {
			isDone = config.shadowOncePerVisit;
			reveal("shadow", "Shadow possession, complete. What a drag.");
		}, config.shadowCreeps * 1000 + 100);
	}
	function wait() {
		clearTimeout(timer);
		if (isDone) return;
		timer = setTimeout(reach, config.shadowWaits * 1000);
	}
	function move(event) {
		if (event.clientX !== undefined) { x = event.clientX; y = event.clientY; }
		shadow.classList.remove("is-out");
		wait();
	}
	for (const type of ["pointermove", "pointerdown", "keydown", "scroll"]) addEventListener(type, move, { passive: true });
	wait();
}

/* ---------- Something green and very small. He hides somewhere else after every reload. ---------- */

// Free space he can stand in, in percent: [part, left from, to, top from, to]
const HIDING_PLACES = {
	wide: [["#chess", 1, 3.5, 12, 86], ["#chess", 94, 96.5, 12, 86], ["#chess", 6, 90, 92, 94], ["#sky", 46, 95, 10, 88], ["#sky", 46, 95, 10, 88], ["#sky", 30, 95, 8, 30]],
	narrow: [["#chess", 5, 85, 1.5, 3], ["#chess", 5, 85, 95, 96], ["#sky", 5, 85, 7, 46], ["#sky", 5, 85, 7, 46]],
};
const between = (from, to) => from + Math.random() * (to - from);

export function startGreen() {
	const book = document.getElementById("book");
	const green = document.createElement("button");
	green.className = "green";
	green.setAttribute("aria-label", "Someone small with green eyes");
	green.innerHTML = galvan;
	const places = HIDING_PLACES[innerWidth > 900 ? "wide" : "narrow"];
	const [part, left, right, top, bottom] = places[Math.floor(Math.random() * places.length)];
	green.style.cssText = `--size: ${config.galvanSize}px; left: ${between(left, right)}%; top: ${between(top, bottom)}%`;
	document.querySelector(part).append(green);

	// While the page is tiny he is the big one, and looks down on it
	const giant = document.createElement("div");
	giant.className = "giant";
	giant.innerHTML = galvan;
	document.body.append(giant);

	function shrink() {
		if (book.classList.contains("is-tiny")) return;
		book.style.transformOrigin = `50% ${scrollY + innerHeight / 2}px`;
		book.classList.add("is-tiny");
		giant.classList.add("is-here");
		reveal("tiny", "Who is five inches tall now?", config.galvanLaughs);
		setTimeout(() => {
			book.classList.remove("is-tiny");
			giant.classList.remove("is-here");
		}, config.galvanLaughs * 1000);
	}
	green.addEventListener("click", shrink);
	return shrink;
}

/* ---------- Words you can type anywhere. ---------- */

export function listenForWords(words) {
	let typed = "";
	addEventListener("keydown", (event) => {
		if (event.key.length !== 1 || event.ctrlKey || event.metaKey) return;
		typed = (typed + event.key.toLowerCase()).slice(-12);
		for (const [word, action] of Object.entries(words)) {
			if (!typed.endsWith(word)) continue;
			typed = "";
			action();
		}
	});
}
