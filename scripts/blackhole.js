// At night the sun on the cover is a black hole. Light is bent around it step by step,
// then printed in ink dots like everything else. It is only redrawn when the mouse moves.

import { createProgram } from "./shader.js";

const SHARPNESS = 0.5; // drawn smaller than shown: the dots hide it

const SPACE = `
precision highp float;
uniform vec2 size;
uniform vec2 middle;   // of the hole
uniform float radius;  // of the sun it replaces
uniform vec2 look;     // where the mouse is, -1 to 1
uniform float dots;    // size of a printing dot

float random(float n) { return fract(sin(n * 91.7) * 43758.5); }
float bands(float r) {
	float a = floor(r * 9.0), f = fract(r * 9.0);
	return mix(random(a), random(a + 1.0), f * f * (3.0 - 2.0 * f));
}

float light(vec2 p) {
	float height = 0.12 + look.y * 0.05;
	vec3 at = vec3(0.0, 15.0 * sin(height), -15.0 * cos(height));
	vec3 forward = normalize(-at);
	vec3 right = normalize(cross(vec3(look.x * 0.12 + 0.16, 1.0, 0.0), forward));
	vec3 up = cross(forward, right);
	vec3 way = normalize(forward + (right * p.x + up * p.y) * 0.23);
	vec3 spin = cross(at, way);
	float bend = dot(spin, spin);
	float sum = 0.0;
	for (int i = 0; i < 110; i++) {
		float r = length(at);
		if (r < 1.0) return sum;           // swallowed
		if (r > 17.0) break;               // escaped
		float move = clamp((r - 0.9) * 0.16, 0.05, 0.9);
		way += -1.5 * bend * at / pow(r, 5.0) * move;
		vec3 next = at + way * move;
		if (at.y * next.y < 0.0) {         // the ray crosses the glowing disk
			vec3 hit = mix(at, next, at.y / (at.y - next.y));
			float far = length(hit.xz);
			if (far > 2.5 && far < 8.5) {
				float glow = (0.35 + 0.65 * bands(far)) * smoothstep(2.5, 3.0, far) * smoothstep(8.5, 4.0, far);
				float toward = dot(normalize(vec3(hit.z, 0.0, -hit.x)), normalize(way));
				sum += glow * (1.0 + toward * 0.65) * (3.6 / far);
			}
		}
		at = next;
	}
	return sum;
}

void main() {
	vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
	vec2 turned = mat2(0.7071, -0.7071, 0.7071, 0.7071) * p / dots;
	vec2 inDot = fract(turned) - 0.5;
	vec2 from = (p - middle) / radius;
	float glow = abs(from.x) > 3.0 || abs(from.y) > 2.0 ? 0.0 : light(vec2(from.x, -from.y));
	float dot = 1.0 - length(inDot) * 1.42;
	float red = smoothstep(-0.12, 0.12, glow * 1.25 - dot);
	float white = smoothstep(-0.12, 0.12, glow * 0.95 - 0.5 - dot);
	vec3 color = mix(vec3(1.0, 0.267, 0.22), vec3(1.0), white);
	float ink = max(red, white);
	gl_FragColor = vec4(color * ink, ink);
}`;

/** Returns a function that draws the hole. Give it the mouse position on the stage. */
export async function createBlackHole(canvas, stage) {
	const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
	if (!gl) return () => {};
	const place = await createProgram(gl, SPACE);

	return (x, y) => {
		const width = Math.round(stage.clientWidth * SHARPNESS);
		const height = Math.round(stage.clientHeight * SHARPNESS);
		if (canvas.width !== width || canvas.height !== height) {
			canvas.width = width;
			canvas.height = height;
			gl.viewport(0, 0, width, height);
		}
		const style = getComputedStyle(stage);
		const isTall = stage.clientWidth / stage.clientHeight <= 0.8;
		const radius = Math.min(stage.clientHeight * 0.41, stage.clientWidth * 0.44);
		gl.uniform2f(place("size"), width, height);
		gl.uniform2f(place("middle"), (width * parseFloat(style.getPropertyValue("--sun-x"))) / 100, (height * parseFloat(style.getPropertyValue("--sun-y"))) / 100);
		gl.uniform1f(place("radius"), radius * SHARPNESS);
		gl.uniform1f(place("dots"), (isTall ? 6 : 7.5) * SHARPNESS);
		gl.uniform2f(place("look"), x / stage.clientWidth * 2 - 1, y / stage.clientHeight * 2 - 1);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	};
}
