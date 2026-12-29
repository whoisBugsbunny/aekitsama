// The rabbit, and the words you can type.

import { lookAt, peekingBunny, standingBunny } from "./bunny.js";
import { reveal } from "./secrets.js";
import { say } from "./subtitles.js";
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
