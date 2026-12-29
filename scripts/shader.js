// Starts drawings that run on the graphics card: the portrait, the black hole, the fire and the time tunnel.

const VERTEX = `attribute vec2 corner; void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

function compile(gl, type, source) {
	const shader = gl.createShader(type);
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	return shader;
}

/**
 * Builds a full-screen drawing and gives back a function that finds its settings by name.
 * The graphics card needs up to half a second for this. Any question before it is done would
 * freeze the page, so this only asks "are you done?" until it is.
 */
export async function createProgram(gl, fragment) {
	const parallel = gl.getExtension("KHR_parallel_shader_compile");
	const program = gl.createProgram();
	const shaders = [compile(gl, gl.VERTEX_SHADER, VERTEX), compile(gl, gl.FRAGMENT_SHADER, fragment)];
	for (const shader of shaders) gl.attachShader(program, shader);
	gl.linkProgram(program);
	while (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
		await new Promise((resolve) => { setTimeout(resolve, 16); });
	}
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		throw new Error(shaders.map((shader) => gl.getShaderInfoLog(shader)).join("\n") || gl.getProgramInfoLog(program));
	}

	gl.useProgram(program);
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // one triangle, larger than the screen
	const corner = gl.getAttribLocation(program, "corner");
	gl.enableVertexAttribArray(corner);
	gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
	const places = {};
	return (name) => (places[name] ??= gl.getUniformLocation(program, name));
}
