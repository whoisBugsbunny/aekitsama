// The time machine at the end of the page, after the kojiki from Kiteretsu Daihyakka: a wooden box
// in two tiers. It flies through a time tunnel to older versions of this site. They are in past/ and are built by tools/past.py.

import { config } from "./config.js";
import { isCalm, write } from "./motion.js";
import { createProgram } from "./shader.js";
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

// Two tiers of planks with posts between them, a louvre window, a ladder, and a notch at the back seat.
// The numbers are pixels of the picture it was drawn after.
const DRIVER = "M296 -54 314 -48 332 -36 342 -29 350 -15 352 5 336 39 343 46 342 53 333 80 321 87 329 100 347 107 349 114 382 134 383 141 398 155 413 175 419 195 132 195 137 161 152 134 219 100 226 93 223 66 214 59 217 25 225 12 222 -9 230 -29 258 -48 282 -54Z";
const SHAPES = `
	<g class="tm-low">
		<path class="tm-line tm-ledge" d="M57 362 L108 318 L628 350 L490 384Z" />
		<path class="tm-line tm-gap" d="M112 270 H630 V346 L476 360 L118 334Z" />
		<path class="tm-line tm-post tm-red" d="M141 270 H160 L162 348 H138Z M370 290 H391 L393 374 H366Z" /><path class="tm-line tm-post" d="M247 280 H269 V364 H245Z" />
		<path class="tm-line tm-front" d="M57 362 L490 384 L470 640 L25 592Z" /><path class="tm-shade" d="M29 540 C170 520 250 600 470 616 L470 640 L25 592Z" />
		<path class="tm-line tm-side" d="M490 384 L628 350 L662 386 V592 L470 640Z" />
		<path class="tm-grain" d="M128 372 L100 596 M233 378 L210 608 M338 383 L317 618 M412 420 L402 530 M178 400 L166 500 M74 430 L62 520 M566 380 L556 610" />
	</g>
	<g class="tm-top">
		<path class="tm-line tm-seat" d="M592 214 L545 200 L556 262 L600 262Z" />
		<g clip-path="url(#tm-rim)"><path class="tm-line tm-body" d="${DRIVER}" /><image class="tm-driver" x="110" y="-65" width="340" height="340" />
			<g transform="translate(286 -2) rotate(10)"><path class="tm-line tm-cap" d="M-65 12 Q-64 -27 -30 -33 Q0 -38 32 -32 Q64 -26 65 14 Q0 -8 -65 12Z" /><path class="tm-line tm-brim" d="M-74 14 Q0 -14 74 16 Q84 28 72 31 Q0 6 -72 29 Q-86 26 -74 14Z" /><circle class="tm-badge" cy="-18" r="11.5" /><path class="tm-letter" d="M-5 -12 L0 -25 L5 -12 M-3 -16 H3" /></g></g>
		<path class="tm-line tm-front" d="M85 158 L486 196 L470 322 L68 282Z" /><path class="tm-shade" d="M72 252 L474 292 L470 322 L68 282Z" />
		<path class="tm-line tm-side" d="M486 196 L544 200 L557 248 L592 214 L650 222 L656 336 L470 322Z" />
		<path class="tm-grain" d="M172 170 L155 288 M358 188 L348 306 M430 212 L424 268 M118 186 L110 240 M620 236 L622 322" />
		<path class="tm-line tm-frame" d="M218 178 L300 186 L292 286 L210 278Z" /><path class="tm-window" d="M231 192 L286 198 L279 272 L224 266Z" /><path class="tm-slat" d="M229 209 L283 215 M227 228 L281 234 M226 247 L280 253" />
	</g>
	<path class="tm-line tm-rung" d="M548 330 H598 V346 H548Z M546 406 H596 V424 H546Z" /><path class="tm-line tm-rung" d="M540 286 L559 288 L553 540 L534 540Z M590 290 L608 292 L605 526 L586 526Z" />
	<g class="tm-sparks"><path d="M60 250 L30 292 L58 300 L20 350" /><path d="M668 262 L640 304 L672 312 L646 366" /><path d="M330 290 L304 326 L336 334 L300 384" /></g>
`;
// Drawn twice: a thick white copy behind it makes the sticker edge
const EDGE = `<path d="M108 270 H630 V350 L662 386 V592 L470 640 L25 592 L57 362 L108 318Z" /><g class="tm-top"><path d="${DRIVER}" /><path d="M85 158 L486 196 L650 222 L656 336 L470 322 L68 282Z" /></g>`;
const MACHINE = `<svg class="tm" viewBox="0 -85 690 745" aria-hidden="true">
	<defs><clipPath id="tm-rim"><path d="M60 -120 H560 V210 L486 200 L60 162Z" /></clipPath></defs>
	<g class="tm-edge">${EDGE}</g>${SHAPES}</svg>`;

// The time tunnel. It starts deep blue, close to the driver. Then a world of navy rings and wet
// watercolour opens out of the middle. The white needles of light fly through both.
const TUNNEL = `
precision highp float;
uniform vec2 size;
uniform float way;     // how far we have flown
uniform float glow;    // 0 to 1: the light at the end
uniform float near;    // 1: all blue, 0: all watercolour, and everything between
float random(float n) { return fract(sin(n * 78.233) * 43758.5453); }
float random2(vec2 p) {                                // no big numbers: they leave hard edges on Intel
	vec3 q = fract(vec3(p.xyx) * 0.1031);
	q += dot(q, q.yzx + 33.33);
	return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(random2(i), random2(i + vec2(1.0, 0.0)), f.x), mix(random2(i + vec2(0.0, 1.0)), random2(i + 1.0), f.x), f.y);
}

/* White needles that fly out of the middle, thin at both ends. */
float needles(float angle, float far, float lanes, float fat, float gaps, float many, float pixel) {
	float a = angle * lanes;
	float lane = mod(floor(a), lanes);
	float along = far * many - way * many * 1.1 + random(lane) * 20.0;
	float number = floor(along), part = fract(along);
	float side = abs(fract(a) - 0.5 - (random(lane + number * 5.0) - 0.5) * 0.4);
	float wide = fat * (0.45 + 0.55 * random(lane * 7.0 + number)) * sin(3.1416 * pow(part, 1.5));
	float edge = pixel * lanes;
	return step(gaps, random(lane * 3.1 + number * 17.7)) * smoothstep(0.0, 0.03, wide) * (1.0 - smoothstep(wide * 0.6 - edge, wide + edge, side));
}

void main() {
	vec2 p = (gl_FragCoord.xy - size * vec2(0.5, 0.5 + near * 0.06)) / min(size.y, size.x * 1.3);
	float r = max(length(p), 0.002);
	vec2 to = p / r;
	float angle = atan(p.y, p.x) / 6.2832 + 0.5;
	float far = log(r);                                    // even steps in depth
	float pixel = 1.0 / (6.2832 * r * min(size.y, size.x * 1.3));
	float depth = far * 1.8 - way;
	vec2 wet = to * 1.6 + vec2(depth * 1.1, depth * -0.8); // paint that travels with the tunnel
	float edge = mix(1.95, -0.6, near);                    // how far the watercolour has opened
	float blue = smoothstep(edge - 0.4, edge + 0.4, r + (noise(p * 3.0) - 0.5) * 0.3);
	vec3 color = vec3(0.0);
	if (blue < 1.0) {
		color = vec3(0.86, 0.87, 0.93);
		color = mix(color, vec3(0.98, 0.62, 0.77), smoothstep(0.40, 0.85, noise(wet)) * 0.95);
		color = mix(color, vec3(0.80, 0.73, 0.95), smoothstep(0.45, 0.90, noise(wet + 71.3)) * 0.8);
		color = mix(color, vec3(0.97, 0.93, 0.70), smoothstep(0.42, 0.90, noise(wet + 31.7)) * 0.9);
		color = mix(color, vec3(0.70, 0.90, 0.80), smoothstep(0.48, 0.90, noise(wet + 57.1)) * 0.9);
		// Wet edges: the blue bleeds into the paint around it
		float turn = fract(depth + (noise(to * 2.2 + 9.0) - 0.5) * 0.12 + (noise(p * 14.0) - 0.5) * 0.09);
		float ring = smoothstep(0.0, 0.15, turn) * (1.0 - smoothstep(0.27, 0.46, turn));
		color = mix(color, vec3(0.24, 0.35, 0.60), ring * (0.78 + 0.22 * noise(wet * 4.0)));
		color = mix(color, vec3(0.88, 0.91, 0.97), 1.0 - smoothstep(0.06, 0.24, r));
	}
	if (blue > 0.0) {
		float shade = noise(wet * 0.9) * 0.6 + noise(p * vec2(9.0, 3.0) + way) * 0.4;
		vec3 deep = mix(vec3(0.07, 0.16, 0.45), vec3(0.24, 0.42, 0.80), smoothstep(0.2, 0.8, shade));
		deep = mix(deep, vec3(0.43, 0.56, 0.86), (1.0 - smoothstep(0.0, 0.4, r)) * 0.6);
		color = mix(color, deep, blue);
	}
	float fat = mix(0.14, 0.20, near);
	float light = max(needles(angle, far, 52.0, fat, 0.25, 1.7, pixel), needles(angle + 0.013, far + 3.0, 66.0, fat * 0.7, 0.40, 2.3, pixel));
	color *= 0.95 + 0.09 * noise(gl_FragCoord.xy * 0.22);  // paper
	color = mix(color, vec3(1.0), light * smoothstep(0.03, 0.12, r));
	color = mix(color, vec3(1.0), 1.0 - smoothstep(glow * 1.5 - 0.25, glow * 1.5, r + 0.001));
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
		<iframe class="old-site" title="An older version of this site" hidden></iframe>
		<div class="panel-board">
			<h2>Where to?</h2>
			<ul>${[...stops].map((stop, index) => `<li><button data-stop="${index}"><b>${toText(toMonths(stop.date))}</b><strong>${stop.name}</strong><span>${stop.text}</span></button></li>`).join("")}
			<li><button data-stop="future"><b>2030</b><strong>The future</strong><span>Does this thing go forward?</span></button></li></ul>
			<button class="trip-close text-button">Stay here</button>
		</div>
		<p class="year" aria-hidden="true"></p>
		<div class="flyer" inert>
			<button class="helm" aria-label="Time machine: options. Drag it, or use the arrow keys, to move it." aria-expanded="false" aria-controls="tm-ladder">${MACHINE}</button>
			<div class="ladder" id="tm-ladder" hidden><p><b></b> <span></span><small>Drag me out of the way</small></p><button data-go="on">Somewhere else</button><a target="_blank" rel="noopener">Own tab</a><button data-go="back">Back to today</button></div>
		</div>`;
	document.body.append(trip);
	return [parked, trip];
}

const clamp = (value, low, high) => Math.max(low, Math.min(value, high));

/** One smooth line through all poses, without a stop at any of them. A pose is [time, x, y, size, turn]. */
function glide(poses, time) {
	const last = poses.length - 1;
	const index = clamp(poses.findLastIndex((pose) => pose[0] <= time), 0, last - 1);
	const [a, b] = [poses[index], poses[index + 1]];
	const span = b[0] - a[0];
	const t = (time - a[0]) / span;
	const slope = (at, part) => (at === 0 || at === last ? 0 : (poses[at + 1][part] - poses[at - 1][part]) / (poses[at + 1][0] - poses[at - 1][0]));
	return [1, 2, 3, 4].map((part) => (2 * t ** 3 - 3 * t ** 2 + 1) * a[part] + (t ** 3 - 2 * t ** 2 + t) * span * slope(index, part)
		+ (3 * t ** 2 - 2 * t ** 3) * b[part] + (t ** 3 - t ** 2) * span * slope(index + 1, part));
}

export function startTimeMachine() {
	if (!config.timeMachine) return;
	const [parked, trip] = build();
	const find = (selector) => trip.querySelector(selector);
	const [tunnel, frame, board, year, flyer, helm, ladder] = [".tunnel", ".old-site", ".panel-board", ".year", ".flyer", ".helm", ".ladder"].map(find);
	const readout = find("h2");
	readout.tabIndex = -1; // start at the question, not with a frame around the first sign
	readout.autofocus = true;
	let place = null; // the draw function's settings, made on the first trip
	let gl;
	let here = null; // the stop we are at, or null for today
	let isBusy = false;

	// The driver's photo is only loaded for people who get near the end of the page
	new IntersectionObserver((entries, observer) => {
		if (!entries.some((entry) => entry.isIntersecting)) return;
		observer.disconnect();
		for (const driver of document.querySelectorAll(".tm-driver")) driver.setAttribute("href", "/art/driver.webp");
	}, { rootMargin: "1500px" }).observe(parked);

	const setStage = (name) => { trip.dataset.stage = name; };

	/** On an old site the machine is outside: it can be moved and has its options on the ladder. */
	function setOutside(isOutside) {
		trip.classList.toggle("is-out", isOutside);
		flyer.inert = !isOutside;
		if (!isOutside) ladder.hidden = true;
	}

	/** Flies the machine from one box on the screen to its new place, like one continuous shot. */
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
		frame.hidden = true;
		setOutside(false);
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
		setTimeout(prepareTunnel, isCalm ? 0 : 950);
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

	// ---------- The flight ----------

	/** The way of the machine: from where it stands, close to the driver, back out, and into the light. */
	function planFlight() {
		const box = helm.getBoundingClientRect();
		const [w, h] = [innerWidth, innerHeight];
		const near = Math.min(h * 1.15, w * 1.8);
		const far = Math.min(h * 0.3, w * 0.42);
		// In the drawing the driver's face is a bit left of the middle, and high up
		const [faceX, faceY] = [near * 0.09, near * 0.35 - h * 0.04];
		const poses = [
			[0, box.left + box.width / 2 - w / 2, box.top + box.height / 2 - h / 2, box.width, 0],
			[0.2, faceX, faceY, near, -2],
			[0.36, faceX - w * 0.01, faceY - h * 0.02, near * 1.03, 2],
			[0.64, w * 0.03, -h * 0.01, far * 1.2, 9],
			[0.82, -w * 0.025, h * 0.02, far * 0.8, -8],
			[1, 0, 0, far * 0.1, 14],
		].map(([time, x, y, size, turn]) => [time, x, y, Math.log(size), turn]); // even steps in depth
		let drawn = 0;
		return (part, passed) => {
			const [x, y, depth, turn] = glide(poses, part);
			const size = Math.exp(depth);
			// Drawn large for the close look and smaller after it, so the lines stay clean
			const goal = part > 0.4 && size < near * 0.5 ? near * 0.5 : near;
			if (goal !== drawn && drawn !== near * 0.5) {
				drawn = goal;
				flyer.style.setProperty("--wide", `${drawn}px`);
			}
			const sway = isCalm ? 0 : Math.sin(passed * 8);
			flyer.style.transform = `translate(${x}px, ${y + sway * innerHeight * 0.005}px) rotate(${turn + sway * 0.7}deg) scale(${size / drawn})`;
		};
	}

	/** Building the tunnel takes the graphics card a moment, so it happens before the flight. */
	async function buildTunnel() {
		gl = tunnel.getContext("webgl", { antialias: false, powerPreference: "low-power" });
		if (!gl) return;
		place = await createProgram(gl, TUNNEL);
		tunnel.width = tunnel.height = 8;
		gl.viewport(0, 0, 8, 8);
		gl.uniform2f(place("size"), 8, 8);
		gl.uniform1f(place("near"), 0.5);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	}
	let tunnelIsBuilt;
	const prepareTunnel = () => (tunnelIsBuilt ??= buildTunnel());

	/** Draws the tunnel while the date runs from one month to another. */
	async function fly(from, to) {
		await prepareTunnel();
		const time = isCalm ? 1.2 : config.timeTravelTakes;
		const direction = Math.sign(to - from) || -1;
		const ratio = Math.min(devicePixelRatio, 1.25) * 0.8;
		tunnel.width = innerWidth * ratio;
		tunnel.height = innerHeight * ratio;
		const setPose = planFlight();
		let passed = 0;
		let last = performance.now();
		return new Promise((resolve) => {
			requestAnimationFrame(function step(now) {
				// The old site loads meanwhile. If that holds a frame up, the flight waits instead of jumping ahead
				passed += clamp(now - last, 0, 40) / 1000;
				last = now;
				const part = Math.min(passed / time, 1);
				const smooth = part * part * (3 - 2 * part);
				const opened = clamp((part - 0.26) / 0.42, 0, 1);
				year.textContent = toText(Math.round(from + (to - from) * smooth));
				setPose(isCalm ? 0.64 : part, passed);
				if (place) {
					gl.viewport(0, 0, tunnel.width, tunnel.height);
					gl.uniform2f(place("size"), tunnel.width, tunnel.height);
					// Picks up speed at the start, then about one ring a second
					gl.uniform1f(place("way"), 20 - (isCalm ? 0 : direction * 1.15 * (passed - 0.4 * (1 - Math.exp(-passed / 0.4)))));
					gl.uniform1f(place("near"), isCalm ? 0 : 1 - opened * opened * (3 - 2 * opened));
					gl.uniform1f(place("glow"), isCalm ? 0 : clamp((part - 0.82) / 0.18, 0, 1) ** 2);
					gl.drawArrays(gl.TRIANGLES, 0, 3);
				}
				if (part < 1) requestAnimationFrame(step);
				else resolve();
			});
			setStage("tunnel");
			setPose(isCalm ? 0.64 : 0, 0);
		});
	}

	/** Puts the machine back under the control of the stylesheet. */
	function endFlight() {
		flyer.style.removeProperty("--wide");
		flyer.style.transform = "";
	}

	async function travel(index) {
		if (isBusy) return;
		isBusy = true;
		const stop = stops[index];
		const from = here ? here.date : NOW;
		setStage("leave"); // the upper tier shakes on its posts
		await seconds(isCalm ? 0 : 0.35); // an old site that is still open fades away
		frame.hidden = true;
		const isLoaded = new Promise((resolve) => { frame.onload = resolve; });
		frame.src = stop.url;
		await seconds(isCalm ? 0 : 0.35);
		await fly(toMonths(from), toMonths(stop.date));
		await Promise.race([isLoaded, seconds(5)]); // slow internet does not strand anyone
		here = stop;
		frame.hidden = false;
		endFlight();
		setOutside(true);
		moveTo(spot.x ?? innerWidth, spot.y ?? innerHeight);
		setStage("arrived");
		if (!isCalm) {
			// Out of the same light it went into
			const box = flyer.getBoundingClientRect();
			flyer.animate([{ opacity: 0, transform: `translate(${innerWidth / 2 - box.left - box.width / 2}px, ${innerHeight / 2 - box.top - box.height / 2}px) rotate(14deg) scale(0.3)` }, { opacity: 1, offset: 0.25 }, { transform: "none" }], { duration: 1000, easing: "cubic-bezier(0.35, 0, 0.15, 1)" });
		}
		ladder.querySelector("b").textContent = toText(toMonths(stop.date));
		ladder.querySelector("span").textContent = stop.name;
		ladder.querySelector("a").href = stop.url;
		await seconds(isCalm ? 0 : 0.9);
		helm.focus({ preventScroll: true });
		isBusy = false;
		unfold(true);
		// Shows once what it can do, then gets out of the way
		clearTimeout(foldTimer);
		foldTimer = setTimeout(() => { if (!ladder.matches(":hover, :focus-within") && !held) unfold(false); }, 4500);
	}

	async function returnToToday() {
		if (isBusy) return;
		isBusy = true;
		unfold(false);
		setStage("leave");
		await seconds(isCalm ? 0 : 0.5);
		const flight = fly(toMonths(here.date), toMonths(NOW));
		await seconds(isCalm ? 0 : 0.5); // the tunnel has faded in over the old site
		frame.hidden = true;
		setOutside(false);
		await flight;
		here = null;
		isBusy = false;
		await closeTrip();
		endFlight();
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

	// ---------- On an old site: move it, and the options on its ladder ----------

	const spot = { x: null, y: null }; // where the visitor left it
	let held = null;
	let wasMoved = false;
	let foldTimer;

	/** Puts the machine somewhere, but never outside the window. The ladder unfolds to where there is room. */
	function moveTo(x, y) {
		const [w, h] = [flyer.offsetWidth, flyer.offsetHeight];
		spot.x = clamp(x, 8, innerWidth - w - 24); // 24: the scrollbar of the old site stays free
		spot.y = clamp(y, 8, innerHeight - h - 12);
		flyer.style.setProperty("--at-x", `${spot.x}px`);
		flyer.style.setProperty("--at-y", `${spot.y}px`);
		flyer.dataset.side = `${spot.y + h / 2 < innerHeight / 2 ? "below" : "above"} ${spot.x + w / 2 < innerWidth / 2 ? "left" : "right"}`;
	}

	function unfold(isOpen) {
		if (ladder.hidden === !isOpen) return;
		helm.setAttribute("aria-expanded", isOpen);
		if (isOpen) ladder.hidden = false;
		if (isCalm) {
			ladder.hidden = !isOpen;
			return;
		}
		const isBelow = flyer.dataset.side.includes("below");
		const closed = { opacity: 0, clipPath: isBelow ? "inset(0 -20px 100% -20px)" : "inset(100% -20px 0 -20px)" };
		const open = { opacity: 1, clipPath: "inset(-20px)" };
		const move = ladder.animate(isOpen ? [closed, open] : [open, closed], { duration: isOpen ? 380 : 200, easing: "cubic-bezier(0.3, 0, 0.2, 1)" });
		if (!isOpen) move.onfinish = () => { ladder.hidden = true; };
	}

	helm.addEventListener("pointerdown", (event) => {
		if (event.button !== 0) return;
		held = { x: event.clientX - spot.x, y: event.clientY - spot.y, startX: event.clientX, startY: event.clientY };
		wasMoved = false;
		helm.setPointerCapture(event.pointerId); // also over the old site
	});
	helm.addEventListener("pointermove", (event) => {
		if (!held) return;
		if (!wasMoved && Math.hypot(event.clientX - held.startX, event.clientY - held.startY) < 6) return;
		wasMoved = true;
		flyer.classList.add("is-held");
		flyer.style.setProperty("--lean", `${clamp(event.movementX * 1.2, -14, 14)}deg`);
		moveTo(event.clientX - held.x, event.clientY - held.y);
	});
	const letGo = () => {
		held = null;
		flyer.classList.remove("is-held");
	};
	helm.addEventListener("pointerup", letGo);
	helm.addEventListener("pointercancel", letGo);
	helm.addEventListener("dragstart", (event) => event.preventDefault());
	helm.addEventListener("click", () => {
		if (!wasMoved) unfold(ladder.hidden);
		wasMoved = false;
	});
	helm.addEventListener("keydown", (event) => {
		const step = { ArrowLeft: [-32, 0], ArrowRight: [32, 0], ArrowUp: [0, -32], ArrowDown: [0, 32] }[event.key];
		if (!step) return;
		event.preventDefault();
		moveTo(spot.x + step[0], spot.y + step[1]);
	});
	addEventListener("resize", () => { if (trip.classList.contains("is-out")) moveTo(spot.x, spot.y); });

	// ---------- Buttons ----------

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
		if (isBusy) return;
		const box = helm.getBoundingClientRect();
		write(readout, "And now?");
		setOutside(false);
		setStage("choose");
		flyFrom(box);
		readout.focus();
	});
	const escape = () => (here ? returnToToday() : closeTrip());
	trip.addEventListener("cancel", (event) => {
		event.preventDefault();
		escape();
	});
	// Escape also works after a click into one of our own old sites
	frame.addEventListener("load", () => {
		try {
			frame.contentWindow.addEventListener("keydown", (event) => { if (event.key === "Escape") escape(); });
		} catch { /* aekit.netlify.app is another site and keeps its keys */ }
	});
	parked.addEventListener("pointerenter", () => say("Some planks, a ladder, and it goes to the past.", 2.5), { once: true });
}
