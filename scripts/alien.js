// Something green and very small. After every reload he hides differently: he flies his ship
// between the stars, or he looks around the edge of the page for a moment and ducks away again.

import { config } from "./config.js";
import { drawStars } from "./fire.js";
import { galvanHead, galvanShip } from "./galvan.js";
import { reveal } from "./secrets.js";

const between = (from, to) => from + Math.random() * (to - from);
const seconds = (time) => new Promise((resolve) => { setTimeout(resolve, time * 1000); });
const picture = (drawing) => (config.galvanImage ? `<img class="galvan" src="${config.galvanImage}" alt="">` : drawing);

function createButton(className, drawing) {
	const button = document.createElement("button");
	button.className = `alien ${className}`;
	button.style.setProperty("--size", `${config.galvanSize}px`);
	button.setAttribute("aria-label", "Someone small with green eyes");
	button.innerHTML = picture(drawing);
	return button;
}

/** He crosses the sky slowly, there and back. The movement itself is in secrets.css. */
function fly(section) {
	const ship = createButton("is-flying", galvanShip);
	ship.style.setProperty("--height", `${between(8, innerWidth > 900 ? 78 : 40)}%`);
	ship.style.setProperty("--trip", `${between(26, 40)}s`);
	ship.style.setProperty("--start", `${-between(0, 40)}s`);
	section.append(ship);
	return ship;
}

/** He looks in from the left or right edge, at a new height every time. */
function peek(section) {
	const head = createButton("is-peeking", galvanHead);
	section.append(head);
	(async () => {
		for (;;) {
			await seconds(between(...config.galvanHides));
			if (!section.classList.contains("is-live")) continue;
			head.classList.toggle("is-right", Math.random() < 0.5);
			head.style.top = `${between(10, 86)}%`;
			head.classList.add("is-out");
			await seconds(config.galvanPeeks);
			head.classList.remove("is-out");
		}
	})();
	return head;
}

export function startAlien() {
	const [chess, sky] = [document.getElementById("chess"), document.getElementById("sky")];
	const hide = [() => fly(sky), () => peek(chess), () => peek(sky)][Math.floor(Math.random() * 3)];
	const alien = hide();

	// When he is found he comes back in full size and takes the whole website with him
	const book = document.getElementById("book");
	const visit = document.createElement("div");
	visit.className = "visit";
	visit.setAttribute("aria-hidden", "true");
	visit.innerHTML = `<div class="beam"></div><div class="big-ship">${galvanShip}</div>`;
	document.body.append(visit);

	async function abduct() {
		if (book.classList.contains("is-tiny")) return;
		drawStars();
		// The tiny page hangs in the beam, whatever part of it you were reading
		book.style.setProperty("--lift", `${scrollY + innerHeight * 0.7 - book.offsetHeight / 2}px`);
		book.style.setProperty("--tiny", Math.min((innerHeight * 0.42) / book.offsetHeight, 0.06));
		visit.classList.add("is-here");
		await seconds(0.55);
		book.classList.add("is-tiny");
		reveal("tiny", "Who is five inches tall now?", config.galvanLaughs);
		await seconds(config.galvanLaughs);
		book.classList.remove("is-tiny");
		await seconds(0.35);
		visit.classList.add("is-leaving");
		await seconds(0.8);
		visit.classList.remove("is-here", "is-leaving");
	}
	alien.addEventListener("click", abduct);
	return abduct;
}
