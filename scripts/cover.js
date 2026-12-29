// The cover portrait. Instead of round printing dots, the ink is made of the letters of his name
// in Japanese, Hindi and English. The picture is only redrawn when something changes.

const LETTERS = ["ア", "エ", "キ", "ト", "サ", "マ", "अं", "कि", "त", "श", "र्मा", "A", "E", "K", "S", "I"];
const MAX_PIXEL_RATIO = 1.5; // sharper than this costs a lot and shows little

const VERTEX = `attribute vec2 corner; void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

const FRAGMENT = `
precision highp float;
uniform vec2 size;       // canvas in CSS pixels
uniform float ratio;     // device pixels per CSS pixel
uniform sampler2D photo;
uniform sampler2D letters;
uniform vec3 box;        // left, top and width of the portrait
uniform vec2 mouse;
uniform float lens;      // 0 to 1: how strongly the letters show around the mouse
uniform float dissolve;  // 0 to 1: the ink lifts off the page
uniform float clones;    // 0 to 1
uniform float glint;     // 0 to 1: light passing over the glasses
uniform float night;
uniform float cell;      // size of one letter
uniform vec3 red;

float random(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

// The letters are stored as soft shapes, so they work like the screen used to print a halftone
float letterAt(vec2 p, vec2 id) {
	float pick = floor(random(id) * 16.0);
	vec2 corner = vec2(mod(pick, 4.0), floor(pick / 4.0));
	return texture2D(letters, (corner + fract(p / cell) * 0.96 + 0.02) / 4.0).r;
}

float lensShape(vec2 uv, vec2 center, vec2 radius) {
	vec2 d = uv - center;
	d = mat2(0.985, -0.174, 0.174, 0.985) * d / radius; // his head is tilted
	return 1.0 - smoothstep(0.92, 1.0, pow(pow(abs(d.x), 3.0) + pow(abs(d.y), 3.0), 0.3333));
}

vec4 portrait(vec2 p, vec3 place) {
	vec2 id = floor(p / cell);
	float r = random(id + 3.0);
	float lift = smoothstep(r * 0.55, r * 0.55 + 0.4, dissolve);
	vec2 from = p + vec2((r - 0.5) * 120.0, 260.0 * (0.3 + r)) * lift * lift;
	vec2 uv = (from - place.xy) / place.z;
	if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec4(0.0);

	vec4 shot = texture2D(photo, uv);
	float outline = 6.0 / place.z;
	float around = max(max(texture2D(photo, uv + vec2(outline, 0.0)).a, texture2D(photo, uv - vec2(outline, 0.0)).a),
	                   max(texture2D(photo, uv + vec2(0.0, outline)).a, texture2D(photo, uv - vec2(0.0, outline)).a));
	float cover = smoothstep(0.35, 0.65, max(shot.a, around));
	float body = smoothstep(0.35, 0.65, shot.a);
	if (cover < 0.01) return vec4(0.0);

	float light = 0.16 + 0.8 * smoothstep(0.04, 0.72, shot.r);
	light = mix(light, 0.1, 1.0 - smoothstep(0.03, 0.13, shot.r));
	float near = lens * (1.0 - smoothstep(50.0, 170.0, distance(p, mouse))) * (1.0 - smoothstep(0.0, 0.15, glint));
	light = mix(light, 0.5 + light * 0.12, near);
	float shade = night > 0.5 ? 1.06 - light : light;
	shade = mix(shade, 0.56, min(lift * 3.0, 1.0)); // letters come apart from each other as they lift
	float ink = smoothstep(-0.06, 0.06, letterAt(p, id) - shade);

	vec3 paper = vec3(1.0);
	vec3 black = vec3(0.067, 0.063, 0.078);
	vec3 color = night > 0.5 ? mix(black, paper, ink) : mix(paper, black, ink);
	color = mix(color, mix(night > 0.5 ? black : paper, red, ink), near * 0.95);

	float glass = max(lensShape(uv, vec2(0.410, 0.352), vec2(0.083, 0.060)), lensShape(uv, vec2(0.572, 0.383), vec2(0.074, 0.058)));
	float sweep = smoothstep(0.0, 0.03, glint * 0.5 - (uv.x - 0.32) - (uv.y - 0.36) * 0.6) * smoothstep(1.0, 0.75, glint);
	color = mix(color, vec3(1.0), glass * sweep);
	color = mix(color, red, glass * sweep * step(0.42, fract((uv.x + uv.y * 0.6) * 9.0 - glint)) * 0.16); // streaks in the glare

	// The white of the page goes first, then the letters fade while they fly
	float alpha = cover * max(1.0 - smoothstep(0.0, 0.3, lift), ink * (1.0 - smoothstep(0.55, 1.0, lift)));
	return vec4(mix(vec3(1.0), color, body) * alpha, alpha);
}

vec4 over(vec4 top, vec4 bottom) { return top + bottom * (1.0 - top.a); }

void main() {
	vec2 p = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio;
	vec4 color = portrait(p, box);
	if (clones > 0.01) {
		float w = box.z * 0.84;
		float top = box.y + box.z - w;
		float middle = box.x + box.z * 0.5 - w * 0.5;
		color = over(color, portrait(p, vec3(middle - box.z * 0.44 * clones, top, w)));
		color = over(color, portrait(p, vec3(middle + box.z * 0.44 * clones, top, w)));
		w = box.z * 0.68;
		top = box.y + box.z - w;
		middle = box.x + box.z * 0.5 - w * 0.5;
		color = over(color, portrait(p, vec3(middle - box.z * 0.80 * clones, top, w)));
		color = over(color, portrait(p, vec3(middle + box.z * 0.80 * clones, top, w)));
	}
	gl_FragColor = color;
}`;

/** Draws each letter as a soft hill: bright in the middle of the stroke, dark far away from it. */
function drawLetters() {
	const cell = 64;
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = cell * 4;
	const pen = canvas.getContext("2d");
	pen.fillStyle = "rgb(36, 36, 36)";
	pen.fillRect(0, 0, canvas.width, canvas.height);
	pen.font = '50px "Dela", "Baloo", sans-serif';
	pen.textAlign = "center";
	pen.textBaseline = "middle";
	pen.lineJoin = "round";
	LETTERS.forEach((letter, index) => {
		const left = (index % 4) * cell;
		const top = Math.floor(index / 4) * cell;
		pen.save();
		pen.beginPath();
		pen.rect(left, top, cell, cell);
		pen.clip();
		for (let width = 34; width >= 0; width -= 2) {
			const level = Math.round(38 + (1 - width / 34) ** 1.4 * 190);
			pen.strokeStyle = pen.fillStyle = `rgb(${level}, ${level}, ${level})`;
			pen.lineWidth = width;
			if (width > 0) pen.strokeText(letter, left + cell / 2, top + cell / 2 + 3, cell - 6);
			else pen.fillText(letter, left + cell / 2, top + cell / 2 + 3, cell - 6);
		}
		pen.restore();
	});
	return canvas;
}

function compile(gl, type, source) {
	const shader = gl.createShader(type);
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
	return shader;
}

/** Compiles a full-screen drawing and returns a function that finds its settings by name. */
export function createProgram(gl, fragment) {
	const program = gl.createProgram();
	gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
	gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragment));
	gl.linkProgram(program);
	gl.useProgram(program);
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	const corner = gl.getAttribLocation(program, "corner");
	gl.enableVertexAttribArray(corner);
	gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
	const places = {};
	return (name) => (places[name] ??= gl.getUniformLocation(program, name));
}

function loadTexture(gl, slot, source) {
	gl.activeTexture(gl.TEXTURE0 + slot);
	gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
}

/** Starts the cover. Returns the tricks the portrait can do. */
export async function startCover({ onGlasses }) {
	const cover = document.getElementById("cover");
	const stage = cover.querySelector(".cover-stage");
	const image = cover.querySelector(".hero");
	const canvas = document.getElementById("hero-canvas");

	const now = { lens: 0, dissolve: 0, clones: 0, glint: 0, x: 0, y: 0 };
	const goal = { ...now };
	let draw = () => {};
	let frame = 0;
	let isInView = true;

	/** Moves everything a little toward its goal, and stops as soon as it has arrived. */
	function step() {
		frame = 0;
		let isMoving = false;
		for (const name in goal) {
			const distance = goal[name] - now[name];
			const isPosition = name === "x" || name === "y";
			if (Math.abs(distance) < (isPosition ? 0.3 : 0.002)) now[name] = goal[name];
			else {
				now[name] += distance * (name === "dissolve" ? 0.35 : name === "glint" ? 0.06 : 0.16);
				isMoving = true;
			}
		}
		draw();
		if (isMoving) wake();
	}
	function wake() {
		if (!frame && isInView) frame = requestAnimationFrame(step);
	}

	function onScroll() {
		const amount = Math.min(Math.max(-cover.getBoundingClientRect().top / (cover.offsetHeight - innerHeight), 0), 1);
		cover.style.setProperty("--scroll", amount.toFixed(4));
		goal.dissolve = Math.min(Math.max((amount - 0.12) / 0.6, 0), 1);
		wake();
	}
	addEventListener("scroll", () => isInView && onScroll(), { passive: true });
	new IntersectionObserver(([entry]) => {
		isInView = entry.isIntersecting;
		onScroll();
	}).observe(cover);

	const tricks = {
		redraw: wake,
		multiply() {
			goal.clones = 1;
			wake();
			setTimeout(() => { goal.clones = 0; wake(); }, 4500);
		},
	};

	const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
	if (!gl) return tricks; // the plain photo stays

	try {
		await Promise.all([image.decode(), document.fonts.load('50px "Dela"', "アA"), document.fonts.load('700 50px "Baloo"', "अ")]);
		const place = createProgram(gl, FRAGMENT);
		loadTexture(gl, 0, image);
		loadTexture(gl, 1, drawLetters());
		gl.uniform1i(place("photo"), 0);
		gl.uniform1i(place("letters"), 1);

		let box = [0, 0, 1];
		const measure = () => {
			const ratio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
			const width = stage.clientWidth;
			const height = stage.clientHeight;
			canvas.width = Math.round(width * ratio);
			canvas.height = Math.round(height * ratio);
			gl.viewport(0, 0, canvas.width, canvas.height);
			const imageWidth = image.offsetWidth;
			box = [image.offsetLeft - imageWidth / 2, image.offsetTop, imageWidth];
			gl.uniform2f(place("size"), width, canvas.height / ratio);
			gl.uniform1f(place("ratio"), ratio);
			gl.uniform1f(place("cell"), width < 700 ? 9 : 13);
			gl.uniform3f(place("box"), ...box);
			wake();
		};

		draw = () => {
			const isNight = document.documentElement.dataset.time === "night";
			gl.uniform2f(place("mouse"), now.x, now.y);
			for (const name of ["lens", "dissolve", "clones", "glint"]) gl.uniform1f(place(name), now[name]);
			gl.uniform1f(place("night"), isNight ? 1 : 0);
			gl.uniform3f(place("red"), ...(isNight ? [1, 0.27, 0.22] : [0.894, 0.192, 0.169]));
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		};

		let glassesAreBusy = false;
		const shine = () => {
			if (glassesAreBusy) return;
			glassesAreBusy = true;
			now.glint = 0;
			goal.glint = 1;
			wake();
			onGlasses();
			setTimeout(() => { now.glint = goal.glint = 0; glassesAreBusy = false; wake(); }, 1600);
		};

		const follow = (event) => {
			const bounds = stage.getBoundingClientRect();
			goal.x = event.clientX - bounds.left;
			goal.y = event.clientY - bounds.top;
			if (goal.lens === 0) { now.x = goal.x; now.y = goal.y; }
			goal.lens = 1;
			const u = (goal.x - box[0]) / box[2];
			const v = (goal.y - box[1]) / box[2];
			if (u > 0.33 && u < 0.65 && v > 0.29 && v < 0.45 && goal.dissolve === 0) shine();
			wake();
		};
		stage.addEventListener("pointermove", follow, { passive: true });
		stage.addEventListener("pointerdown", follow, { passive: true }); // a tap on a touch screen
		stage.addEventListener("pointerleave", () => { goal.lens = 0; wake(); });

		new ResizeObserver(measure).observe(stage);
		measure();
		step();
		cover.classList.add("has-shader");
	} catch (error) {
		console.warn("The ink portrait could not start, showing the photo instead.", error);
	}
	return tricks;
}
