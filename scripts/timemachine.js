// The time machine at the end of the page, after the kojiki from Kiteretsu Daihyakka: a wooden tub
// with three seats and its wires hanging out. It flies through a time tunnel to older versions of
// this site. They are in past/ and are built by tools/past.py.

import { config } from "./config.js";
import { createProgram } from "./cover.js";
import { isCalm, write } from "./motion.js";
import { say } from "./subtitles.js";

const NOW = [2026, 12];
const stops = [
	{ date: [2023, 10], name: "aekit", text: "My first portfolio. Orange, with a Marshmello shirt.", url: "https://aekit.netlify.app" },
	{ date: [2024, 8], name: "The first aekitsama", text: "The shutter and the portrait made of text appear.", url: "/past/2024/" },
	{ date: [2026, 1], name: "By hand", text: "The last version I typed myself, with the files page.", url: "/past/2026-by-hand/" },
	{ date: [2026, 12], name: "ai-code", text: "Cleaned up together with an AI, before it went mad.", url: "/past/2026-ai-code/" },
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const toMonths = ([year, month]) => year * 12 + month - 1;
const toText = (months) => `${MONTHS[((months % 12) + 12) % 12]} ${Math.floor(months / 12)}`;
const seconds = (time) => new Promise((resolve) => { setTimeout(resolve, time * 1000); });

// ---------- The drawing ----------

const planks = [118, 134, 150].map((y) => `<path class="tm-grain" d="M52 ${y} H228 M70 ${y - 7} H112 M150 ${y - 8} H206" />`).join("");
const SHAPES = `
	<g class="tm-lamp"><path class="tm-line tm-ink" d="M236 84 V52" /><path class="tm-line tm-paper" d="M224 52 H248 L244 34 H228Z" /></g>
	<path class="tm-line tm-wood" d="M64 92 V54 Q64 46 72 46 H92 Q100 46 100 54 V92Z M116 92 V48 Q116 40 124 40 H144 Q152 40 152 48 V92Z" />
	<g clip-path="url(#tm-seat)"><image class="tm-driver" href="/art/hero.webp" x="110" y="8" width="150" height="150" /></g>
	<path class="tm-line tm-wood" d="M34 88 H256 L246 166 H46Z" />${planks}
	<path class="tm-line tm-band" d="M32 84 H258 V97 H32Z" /><path class="tm-line tm-band" d="M41 148 H251 L250 159 H43Z" />
	<path class="tm-line tm-ink" d="M52 166 V182 M112 166 V182 M186 166 V182 M238 166 V182" /><path class="tm-line tm-wood" d="M34 180 H252 Q270 180 274 168 L282 172 Q276 192 254 192 H34Z" />
	<g class="tm-gauge"><circle class="tm-line tm-paper" cx="92" cy="126" r="19" /><path class="tm-thin" d="M92 111 V114 M92 138 V141 M77 126 H80 M104 126 H107" /><path class="tm-hand" d="M92 126 V114" /><path class="tm-hand tm-fast" d="M92 126 H102" /></g>
	<path class="tm-line tm-paper" d="M206 104 H240 L237 136 H204Z" />
	<path class="tm-wire tm-red" d="M212 112 C226 130 252 96 268 118 C280 134 262 150 274 162" /><path class="tm-wire" d="M220 128 C240 150 262 122 280 140 C290 150 284 158 290 166" /><path class="tm-wire tm-red" d="M230 110 C250 104 258 132 284 122" />
	<g class="tm-sparks"><path d="M270 100 L276 108 L272 110 L280 120" /><path d="M288 130 L282 138 L289 140 L284 150" /><path d="M262 146 L256 154 L263 155 L258 164" /></g>
	<g class="tm-lever"><path class="tm-line tm-ink" d="M50 88 L36 48" /><circle class="tm-line tm-knob" cx="35" cy="44" r="9" /></g>
`;
// Drawn twice: a thick white copy behind it makes the sticker edge
const MACHINE = `<svg class="tm" viewBox="0 0 300 200" aria-hidden="true">
	<defs><clipPath id="tm-seat"><path d="M80 0 H230 V104 H80Z" /></clipPath></defs>
	<g class="tm-edge">${SHAPES.replace(/<g class="tm-sparks">.*?<\/g>/s, "")}</g>${SHAPES}</svg>`;

const CLOCK = `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" /><path d="M30 8 V13 M30 47 V52 M8 30 H13 M47 30 H52" /><path class="hour" d="M30 30 V18" /><path class="minute" d="M30 30 H44" /></svg>`;

const TUNNEL = `
precision highp float;
uniform vec2 size;
uniform float way;     // how far we have flown
uniform float glow;    // 0 to 1: the light at the end
float random(float n) { return fract(sin(n * 78.233) * 43758.5453); }
void main() {
	vec2 p = (gl_FragCoord.xy - size * 0.5) / size.y;
	p += 0.05 * vec2(sin(way * 0.9), cos(way * 0.7));   // the tunnel bends
	float r = length(p);
	float angle = atan(p.y, p.x) / 6.2832;
	float depth = 0.22 / max(r, 0.004) + way;
	// Thin lines instead of thick stripes: calm for the eyes
	float turn = angle + depth * 0.07;
	float lane = floor(turn * 26.0);
	float line = abs(fract(turn * 26.0) - 0.5) * 2.0;
	float dash = step(0.35, fract(depth * 0.22 + random(lane)));
	float streak = (1.0 - smoothstep(0.10, 0.22, line)) * dash;
	float ring = 1.0 - smoothstep(0.02, 0.07, abs(fract(depth * 0.45) - 0.5));
	float fade = smoothstep(0.02, 0.45, r);
	vec3 color = vec3(0.067, 0.063, 0.078);
	color = mix(color, vec3(0.894, 0.192, 0.169), ring * fade * 0.9);
	color = mix(color, vec3(1.0), streak * fade * (random(lane + 9.0) > 0.25 ? 0.85 : 0.0));
	vec2 dots = fract(gl_FragCoord.xy / 6.0) - 0.5;
	color = mix(color, vec3(0.894, 0.192, 0.169), step(length(dots), 0.42 * (1.0 - smoothstep(0.1, 0.5, r))) * 0.8);
	color = mix(color, vec3(1.0), 1.0 - smoothstep(glow * 1.3 - 0.06, glow * 1.3, r + 0.001));
	gl_FragColor = vec4(color, 1.0);
}`;

function build() {
	const parked = document.createElement("div");
	parked.className = "tm-shed";
	parked.innerHTML = `<p class="narration" lang="ja">航時機</p><button aria-label="Open the time machine">${MACHINE}</button>`;
	document.getElementById("contact").append(parked);

	const trip = document.createElement("dialog");
	trip.className = "trip";
	trip.setAttribute("aria-label", "Time machine");
	trip.innerHTML = `
		<canvas class="tunnel" aria-hidden="true"></canvas>
		<div class="clocks" aria-hidden="true">${CLOCK.repeat(9)}</div>
		<iframe class="old-site" title="An older version of this site" hidden></iframe>
		<div class="panel-board">
			<h2>Where to?</h2>
			<ul>${[...stops].map((stop, index) => `<li><button data-stop="${index}"><b>${toText(toMonths(stop.date))}</b><strong>${stop.name}</strong><span>${stop.text}</span></button></li>`).join("")}
			<li><button data-stop="future"><b>2030</b><strong>The future</strong><span>Does this thing go forward?</span></button></li></ul>
			<button class="trip-close text-button">Stay here</button>
		</div>
		<p class="year" aria-hidden="true"></p>
		<div class="flyer">${MACHINE}</div>
		<div class="landed" hidden><p><b></b> <span></span></p><button class="go" data-go="back">Back to today</button><button class="go" data-go="on">Somewhere else</button><a class="go" target="_blank" rel="noopener">Own tab</a></div>`;
	document.body.append(trip);
	return [parked, trip];
}

export function startTimeMachine() {
	if (!config.timeMachine) return;
	const [parked, trip] = build();
	const find = (selector) => trip.querySelector(selector);
	const [tunnel, clocks, frame, board, year, flyer, landed] = [".tunnel", ".clocks", ".old-site", ".panel-board", ".year", ".flyer", ".landed"].map(find);
	const readout = find("h2");
	readout.tabIndex = -1; // start at the question, not with a frame around the first sign
	readout.autofocus = true;
	let place = null; // the draw function's settings, made on the first trip
	let gl;
	let here = null; // the stop we are at, or null for today
	let isBusy = false;

	const setStage = (name) => { trip.dataset.stage = name; };

	/** Flies the tub from one box on the screen to its new place, like one continuous shot. */
	function flyFrom(box, time = 700) {
		if (isCalm) return;
		const to = flyer.getBoundingClientRect();
		const [x, y] = [box.left + box.width / 2 - to.left - to.width / 2, box.top + box.height / 2 - to.top - to.height / 2];
		flyer.animate([{ transform: `translate(${x}px, ${y}px) scale(${box.width / to.width})` }, { transform: `translate(${x * 0.4}px, ${y * 0.4 - 60}px) scale(${(1 + box.width / to.width) / 2}) rotate(-7deg)`, offset: 0.5 }, { transform: "none" }], { duration: time, easing: "cubic-bezier(0.4, 0, 0.2, 1)" });
	}

	function openTrip() {
		if (trip.open) return;
		const box = parked.querySelector("svg").getBoundingClientRect();
		here = null;
		write(readout, "Where to?");
		frame.hidden = landed.hidden = true;
		setStage("choose");
		trip.style.setProperty("--x", `${box.left + box.width / 2}px`);
		trip.style.setProperty("--y", `${box.top + box.height / 2}px`);
		trip.showModal();
		parked.classList.add("is-away");
		if (!isCalm) {
			trip.animate([{ clipPath: "circle(0 at var(--x) var(--y))" }, { clipPath: "circle(150vmax at var(--x) var(--y))" }], { duration: 650, easing: "cubic-bezier(0.6, 0, 0.2, 1)" });
			board.querySelectorAll("li").forEach((item, index) => item.animate([{ opacity: 0, transform: "translateY(40px)" }, { opacity: 1, transform: "none" }], { duration: 450, delay: 350 + index * 80, easing: "cubic-bezier(0.2, 1.3, 0.4, 1)", fill: "backwards" }));
		}
		flyFrom(box, 900);
	}

	async function closeTrip() {
		if (isBusy) return;
		if (!isCalm) await trip.animate([{ clipPath: "circle(150vmax at var(--x) var(--y))" }, { clipPath: "circle(0 at var(--x) var(--y))" }], { duration: 480, easing: "cubic-bezier(0.6, 0, 0.3, 1)", fill: "forwards" }).finished;
		trip.close();
		trip.getAnimations().forEach((animation) => animation.cancel());
		parked.classList.remove("is-away");
		frame.removeAttribute("src"); // old sites must not keep running
		frame.hidden = true;
		if (!isCalm) parked.querySelector("svg").animate([{ transform: "translateY(-60px) rotate(-6deg)" }, { transform: "none", offset: 0.5 }, { transform: "translateY(-10px) rotate(2deg)", offset: 0.7 }, { transform: "none" }], { duration: 620, easing: "ease-in" });
	}

	/** Draws the tunnel while the date runs from one month to another. */
	function fly(from, to) {
		const time = config.timeTravelTakes * 1000;
		const direction = Math.sign(to - from) || -1;
		const ratio = Math.min(devicePixelRatio, 1.25);
		tunnel.width = innerWidth * ratio * 0.8;
		tunnel.height = innerHeight * ratio * 0.8;
		if (!place) {
			gl = tunnel.getContext("webgl", { antialias: false, powerPreference: "low-power" });
			if (gl) place = createProgram(gl, TUNNEL);
		}
		clocks.style.setProperty("--spin", direction);
		const start = performance.now();
		return new Promise((resolve) => {
			requestAnimationFrame(function step(now) {
				const part = Math.min(Math.max(now - start, 0) / time, 1);
				const smooth = part * part * (3 - 2 * part);
				year.textContent = toText(Math.round(from + (to - from) * smooth));
				if (place) {
					gl.viewport(0, 0, tunnel.width, tunnel.height);
					gl.uniform2f(place("size"), tunnel.width, tunnel.height);
					gl.uniform1f(place("way"), 20 - direction * -1 * (part * 3.4 + smooth * 2.2));
					gl.uniform1f(place("glow"), Math.max((part - 0.82) / 0.18, 0) ** 2);
					gl.drawArrays(gl.TRIANGLES, 0, 3);
				}
				if (part < 1) requestAnimationFrame(step);
				else resolve();
			});
		});
	}

	/** The lever, the sparks, and off we go. */
	async function depart() {
		setStage("leave");
		await seconds(isCalm ? 0 : 1);
		setStage("tunnel");
	}

	async function travel(index) {
		if (isBusy) return;
		isBusy = true;
		const stop = stops[index];
		const from = here ? here.date : NOW;
		landed.hidden = true;
		const isLoaded = new Promise((resolve) => { frame.onload = resolve; });
		frame.src = stop.url;
		await depart();
		await fly(toMonths(from), toMonths(stop.date));
		await Promise.race([isLoaded, seconds(5)]); // slow internet does not strand anyone
		here = stop;
		frame.hidden = false;
		setStage("arrived");
		if (!isCalm) frame.animate([{ clipPath: "circle(0 at 50% 50%)" }, { clipPath: "circle(75vmax at 50% 50%)" }], { duration: 750, easing: "cubic-bezier(0.6, 0, 0.2, 1)" });
		landed.querySelector("b").textContent = toText(toMonths(stop.date));
		landed.querySelector("span").textContent = stop.name;
		landed.querySelector("a").href = stop.url;
		await seconds(isCalm ? 0 : 0.7);
		landed.hidden = false;
		if (!isCalm) landed.animate([{ opacity: 0, transform: "translateY(50px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(0.2, 1.4, 0.4, 1)" });
		isBusy = false;
	}

	async function returnToToday() {
		if (isBusy) return;
		isBusy = true;
		landed.hidden = true;
		await depart();
		frame.hidden = true;
		await fly(toMonths(here.date), toMonths(NOW));
		here = null;
		isBusy = false;
		closeTrip();
	}

	/** It never worked for them either: only the past, and forward makes a short circuit. */
	async function tryFuture() {
		if (isBusy) return;
		isBusy = true;
		setStage("broken");
		await seconds(isCalm ? 0 : 1.3);
		write(readout, "Short circuit. It only goes to the past. The future is not written yet.");
		setStage("choose");
		isBusy = false;
	}

	parked.querySelector("button").addEventListener("click", openTrip);
	board.addEventListener("click", (event) => {
		const button = event.target.closest("[data-stop]");
		if (!button) return;
		if (button.dataset.stop === "future") tryFuture();
		else travel(Number(button.dataset.stop));
	});
	find(".trip-close").addEventListener("click", () => (here ? returnToToday() : closeTrip()));
	find("[data-go=back]").addEventListener("click", returnToToday);
	find("[data-go=on]").addEventListener("click", () => {
		landed.hidden = true;
		write(readout, "And now?");
		setStage("choose");
	});
	trip.addEventListener("cancel", (event) => {
		event.preventDefault();
		if (here) returnToToday();
		else closeTrip();
	});
	parked.addEventListener("pointerenter", () => say("A wooden tub, some wires, and it goes to the past.", 2.5), { once: true });
}
