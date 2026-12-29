// A real piece of the night sky: Orion, and the Hare under his feet.
// It is drawn once, and again only when you point at a star.

import { lookAt, standingBunny } from "./bunny.js";
import { write } from "./motion.js";
import { reveal } from "./secrets.js";
import { stars } from "./stars.js";

const CENTER = { hours: 5.55, degrees: -9 };
const DEGREES_HIGH = 47; // how much sky fits in the height of the page
const NEEDED = 5; // stars of the Hare to light before he appears
const ORION = ["Lam-Alp", "Lam-Gam", "Alp-Gam", "Alp-Zet", "Gam-Del", "Zet-Eps", "Eps-Del", "Zet-Kap", "Del-Bet", "Kap-Bet"];
const HARE = ["Lam-Mu", "Kap-Mu", "Mu-Alp", "Mu-Eps", "Eps-Bet", "Bet-Alp", "Alp-Zet", "Zet-Eta", "Eta-Del", "Del-Gam", "Gam-Bet"];

const section = document.getElementById("sky");
const canvas = document.getElementById("sky-canvas");
const readout = document.getElementById("sky-readout");
const pen = canvas.getContext("2d");
const byKey = new Map(stars.filter((star) => star[6]).map((star) => [star[6], star]));
const lit = new Set();
let pointed = null;
let hare = 0; // 0 to 1: how much of the Hare is drawn
let scale = 1;

/** Where a star stands on the page, with north up and east to the left, as you see it facing south. */
function place([hours, degrees]) {
	const turn = ((hours - CENTER.hours) * 15 * Math.PI) / 180;
	const up = (degrees * Math.PI) / 180;
	const tilt = (CENTER.degrees * Math.PI) / 180;
	const x = Math.cos(up) * Math.sin(turn);
	const y = Math.cos(tilt) * Math.sin(up) - Math.sin(tilt) * Math.cos(up) * Math.cos(turn);
	const depth = 1 + Math.sin(tilt) * Math.sin(up) + Math.cos(tilt) * Math.cos(up) * Math.cos(turn);
	const zoom = (scale * 180 * 2) / Math.PI / depth;
	const middle = section.clientWidth * (section.clientWidth > 900 ? 0.62 : 0.5);
	return [middle - x * zoom, section.clientHeight * (section.clientWidth > 900 ? 0.5 : 0.36) - y * zoom];
}

function drawLines(constellation, links, amount) {
	links.forEach((link, index) => {
		const part = Math.min(Math.max(amount * links.length - index, 0), 1);
		if (part === 0) return;
		const [from, to] = link.split("-").map((letter) => place(byKey.get(`${constellation}-${letter}`)));
		pen.beginPath();
		pen.moveTo(...from);
		pen.lineTo(from[0] + (to[0] - from[0]) * part, from[1] + (to[1] - from[1]) * part);
		pen.stroke();
	});
}

function draw() {
	const ratio = Math.min(devicePixelRatio, 2);
	pen.setTransform(ratio, 0, 0, ratio, 0, 0);
	pen.clearRect(0, 0, section.clientWidth, section.clientHeight);

	pen.lineWidth = 1.5;
	pen.strokeStyle = "#ffffff59";
	drawLines("Ori", ORION, 1);
	pen.lineWidth = 3;
	pen.strokeStyle = "#ff4438";
	drawLines("Lep", HARE, hare);

	for (const star of stars) {
		const [x, y] = place(star);
		const size = Math.max(5.6 - star[2], 0.7) * 0.85;
		const isLit = lit.has(star[6]);
		pen.fillStyle = isLit || star[4] ? "#ff4438" : "#fff";
		pen.beginPath();
		pen.arc(x, y, isLit ? size + 2 : size, 0, 7);
		pen.fill();
		if (star !== pointed) continue;
		pen.lineWidth = 2;
		pen.strokeStyle = "#fff";
		pen.beginPath();
		pen.arc(x, y, size + 9, 0, 7);
		pen.stroke();
	}
}

function measure() {
	const ratio = Math.min(devicePixelRatio, 2);
	canvas.width = section.clientWidth * ratio;
	canvas.height = section.clientHeight * ratio;
	scale = section.clientHeight / DEGREES_HIGH;
	draw();
}

/** Distances to stars are estimates, so 863 becomes "about 860". */
function round(years) {
	const step = 10 ** Math.max(Math.floor(Math.log10(years)) - 1, 0);
	return Math.round(years / step) * step;
}

function describe(star) {
	const years = round(star[3]);
	const left = new Date().getFullYear() - years;
	const when = left > 0 ? `around the year ${left}` : `around ${1 - left} BC`;
	return `${star[5] ?? "A star with no name"}, about ${years.toLocaleString("en")} light years away. The light you see left ${when}.`;
}

/** The bunny from the logo steps out next to his constellation. */
function showBunny() {
	const host = document.createElement("div");
	host.className = "sky-bunny";
	host.innerHTML = standingBunny;
	const [x, y] = place(byKey.get("Lep-Alp"));
	const isWide = section.clientWidth > 900;
	host.style.left = `${x + (isWide ? 210 : 0)}px`;
	host.style.top = `${y + (isWide ? 10 : 190)}px`;
	section.append(host);
	requestAnimationFrame(() => host.classList.add("is-here"));
	section.addEventListener("pointermove", (event) => lookAt(host.firstElementChild, event.clientX, event.clientY), { passive: true });
}

function drawHare() {
	const start = performance.now();
	requestAnimationFrame(function frame(now) {
		hare = Math.min(Math.max(now - start, 0) / 1600, 1);
		draw();
		if (hare < 1) requestAnimationFrame(frame);
		else showBunny();
	});
	reveal("hare", "Lepus, the Hare. He has been hiding from Orion for two thousand years.", 5);
}

export function startSky() {
	const point = (event) => {
		const box = canvas.getBoundingClientRect();
		const [x, y] = [event.clientX - box.left, event.clientY - box.top];
		let nearest = null;
		let shortest = event.pointerType === "mouse" ? 26 : 34;
		for (const star of stars) {
			if (!star[3]) continue;
			const [sx, sy] = place(star);
			const distance = Math.hypot(sx - x, sy - y) - (star[5] ? 6 : 0); // named stars are easier to catch
			if (distance < shortest) [nearest, shortest] = [star, distance];
		}
		if (nearest === pointed) return;
		pointed = nearest;
		if (nearest) {
			let text = describe(nearest);
			if (nearest[6]?.startsWith("Lep") && HARE.some((link) => link.split("-").includes(nearest[6].slice(4))) && hare === 0) {
				lit.add(nearest[6]);
				if (lit.size < NEEDED) text += ` Something is here: ${lit.size} of ${NEEDED}.`;
				if (lit.size === NEEDED) drawHare();
			}
			write(readout, text);
		}
		draw();
	};
	canvas.addEventListener("pointermove", point, { passive: true });
	canvas.addEventListener("pointerdown", point, { passive: true });
	new ResizeObserver(measure).observe(section);
}
