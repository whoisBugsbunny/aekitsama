// Day and night. The button switches quietly. The three hand seals burn the page.

import { config } from "./config.js";
import { createProgram } from "./cover.js";
import { reveal } from "./secrets.js";
import { say } from "./subtitles.js";

const FIRE_MS = config.fireBurns * 1000;
const SEALS = ["亥", "午", "寅"]; // Boar, Horse, Tiger
const root = document.documentElement;
const button = document.getElementById("time-button");

const FLAMES = `
precision mediump float;
uniform vec2 size;
uniform vec2 origin;
uniform float time;   // 0 to 1
uniform vec3 ash;     // the colour of the new page

float random(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(random(i), random(i + vec2(1.0, 0.0)), f.x), mix(random(i + vec2(0.0, 1.0)), random(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
	vec2 p = gl_FragCoord.xy / size.y;
	float rough = noise(p * 5.0) * 0.55 + noise(p * 13.0 + time * 2.0) * 0.3 + noise(p * 34.0 - time * 3.0) * 0.15;
	float reach = distance(p, origin / size.y) / 2.1;
	float burned = time * 1.45 - reach - rough * 0.42;
	if (burned < 0.0) { gl_FragColor = vec4(0.0); return; }
	vec3 color = mix(vec3(1.0, 0.86, 0.45), vec3(1.0, 0.36, 0.06), smoothstep(0.0, 0.03, burned));
	color = mix(color, vec3(0.1, 0.03, 0.03), smoothstep(0.03, 0.075, burned));
	color = mix(color, ash, smoothstep(0.085, 0.16, burned));
	gl_FragColor = vec4(color, 1.0);
}`;

const getTime = () => root.dataset.time;

function drawStars() {
	const tile = document.createElement("canvas");
	tile.width = tile.height = 640;
	const pen = tile.getContext("2d");
	pen.fillStyle = "#fff";
	for (let i = 0; i < 90; i++) {
		pen.globalAlpha = 0.15 + Math.random() * 0.6;
		const size = Math.random() < 0.08 ? 2.4 : 1.2;
		pen.fillRect(Math.random() * 640, Math.random() * 640, size, size);
	}
	root.style.setProperty("--stars", `url(${tile.toDataURL()})`);
}

/** Switches quietly, with a shadow that slides over the page like an eclipse. */
function eclipse(change) {
	if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
		change();
		return;
	}
	const box = button.getBoundingClientRect();
	root.style.setProperty("--eclipse-x", `${box.left + box.width / 2}px`);
	root.style.setProperty("--eclipse-y", `${box.top + box.height / 2}px`);
	document.startViewTransition(change);
}

/** Switches between "day" and "night". */
export function setTime(time, onChange) {
	if (time === "night" && !root.style.getPropertyValue("--stars")) drawStars();
	root.dataset.time = time;
	button.textContent = time === "day" ? "Night" : "Day";
	localStorage.setItem("time", time);
	onChange();
}

function burn(x, y, onCovered) {
	const canvas = document.createElement("canvas");
	canvas.className = "fire";
	canvas.width = innerWidth / 2; // flames are soft, half the pixels are enough
	canvas.height = innerHeight / 2;
	const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, powerPreference: "low-power" });
	if (!gl || matchMedia("(prefers-reduced-motion: reduce)").matches) {
		onCovered();
		return;
	}
	const place = createProgram(gl, FLAMES);
	gl.viewport(0, 0, canvas.width, canvas.height);
	gl.uniform2f(place("size"), canvas.width, canvas.height);
	gl.uniform2f(place("origin"), x / 2, (innerHeight - y) / 2);
	gl.uniform3f(place("ash"), ...(getTime() === "day" ? [0.047, 0.047, 0.067] : [1, 1, 1]));
	document.body.append(canvas);

	const start = performance.now();
	requestAnimationFrame(function frame(now) {
		const time = Math.max(now - start, 0) / FIRE_MS;
		gl.uniform1f(place("time"), Math.min(time, 1));
		gl.drawArrays(gl.TRIANGLES, 0, 3);
		if (time < 1) {
			requestAnimationFrame(frame);
			return;
		}
		onCovered();
		canvas.style.opacity = 0;
		setTimeout(() => {
			gl.getExtension("WEBGL_lose_context")?.loseContext();
			canvas.remove();
		}, 400);
	});
}

export function startFire({ onChange }) {
	const other = () => (getTime() === "day" ? "night" : "day");
	if ((localStorage.getItem("time") ?? config.startTime) === "night") setTime("night", onChange);
	button.addEventListener("click", () => eclipse(() => setTime(other(), onChange)));

	function cast(x, y) {
		burn(x, y, () => setTime(other(), onChange));
		reveal("fire", "Fire Style. Sorry about your page.");
	}

	// The seals are hidden at the end of three different parts of the site
	const spots = ["#work", "#by-hand", ".colophon"].map((selector) => document.querySelector(selector));
	let made = 0;
	const seals = SEALS.map((sign, index) => {
		const seal = document.createElement("button");
		seal.className = "seal";
		seal.lang = "ja";
		seal.textContent = sign;
		seal.setAttribute("aria-label", `Seal: ${["Boar", "Horse", "Tiger"][index]}`);
		seal.addEventListener("click", (event) => {
			if (index !== made) {
				made = index === 0 ? 1 : 0;
				seals.forEach((item, i) => item.classList.toggle("is-lit", i < made));
				say(made === 1 ? "Boar. Two more." : "Wrong order. The Boar comes first.");
				return;
			}
			made += 1;
			seal.classList.add("is-lit");
			if (made < SEALS.length) {
				say(made === 1 ? "Boar. Two more." : "Horse. One more.");
				return;
			}
			made = 0;
			const box = seal.getBoundingClientRect();
			cast(event.clientX || box.left, event.clientY || box.top);
			setTimeout(() => seals.forEach((item) => item.classList.remove("is-lit")), FIRE_MS);
		});
		const spot = document.createElement("div");
		spot.className = "seal-spot";
		spot.append(seal);
		spots[index].append(spot);
		return seal;
	});
	return () => cast(innerWidth / 2, innerHeight);
}
