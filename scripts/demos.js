// Chapter 1: three small working models of how the projects are put together.

const SVG = "http://www.w3.org/2000/svg";

/** Creates an SVG element, for example draw("circle", { r: 9 }). */
function draw(tag, attributes = {}, ...children) {
	const element = document.createElementNS(SVG, tag);
	for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
	element.append(...children);
	return element;
}

/** Makes an SVG group behave like a button, with the mouse and the keyboard. */
function onPress(group, action) {
	group.setAttribute("role", "button");
	group.setAttribute("tabindex", "0");
	group.addEventListener("click", action);
	group.addEventListener("keydown", (event) => {
		if (event.key !== "Enter" && event.key !== " ") return;
		event.preventDefault();
		action();
	});
}

/* ---------- TTRated: every bank has its own parser ---------- */

export function startTTRated() {
	const banks = ["SBI", "HDFC", "ICICI", "Axis", "Kotak", "Canara"];
	const readout = document.getElementById("ttrated-readout");
	const broken = new Set();

	function report() {
		const working = banks.length - broken.size;
		if (broken.size === 0) readout.textContent = "All six banks are read again.";
		else if (working === 0) readout.textContent = "All six are broken. The website is still up, with every rate it already saved.";
		else {
			const names = new Intl.ListFormat("en").format([...broken]);
			const what = broken.size === 1 ? "changed its page, so its parser broke" : "changed their pages, so their parsers broke";
			const others = working === 1 ? "The last one still works" : `The other ${working} still work`;
			readout.textContent = `${names} ${what}. ${others}, and the website is up.`;
		}
	}

	banks.forEach((name, index) => {
		const x = 10 + index * 78;
		const group = draw("g", { class: "bank", "aria-label": `Break ${name}'s page`, "aria-pressed": "false" },
			draw("rect", { x, y: 16, width: 70, height: 42 }), draw("text", { x: x + 35, y: 43 }, name));
		onPress(group, () => {
			const isBroken = !broken.has(name);
			isBroken ? broken.add(name) : broken.delete(name);
			group.classList.toggle("is-broken", isBroken);
			group.setAttribute("aria-pressed", isBroken);
			document.getElementById(`wire-${index}`).classList.toggle("is-broken", isBroken);
			report();
		});
		document.getElementById("banks").append(group);
	});
}

/* ---------- Echonomy: a shock travels along the dependencies ---------- */

// Names and links are taken from Echonomy's own data. Only the positions are made up.
const industries = {
	oil: ["Crude oil", 52, 70], gas: ["Natural gas", 58, 225],
	diesel: ["Diesel", 160, 40], jet: ["Jet fuel", 165, 112], petro: ["Petrochemicals", 165, 182], fert: ["Fertiliser", 165, 255], power: ["Gas power", 130, 325],
	trucks: ["Trucking", 290, 28], ships: ["Shipping", 385, 62], flights: ["Air transport", 290, 118], fibre: ["Synthetic fibre", 285, 180], textiles: ["Textiles", 390, 145], clothes: ["Clothing", 390, 212], wheat: ["Wheat", 285, 246],
	electricity: ["Electricity", 245, 318], chips: ["Advanced chips", 372, 290], phones: ["Smartphones", 385, 358], servers: ["Servers", 300, 395], cloud: ["Cloud", 190, 412], ai: ["AI models", 75, 425],
};
const supplies = [
	["oil", "diesel"], ["oil", "jet"], ["gas", "petro"], ["gas", "fert"], ["gas", "power"], ["diesel", "trucks"], ["diesel", "ships"], ["diesel", "wheat"],
	["jet", "flights"], ["petro", "fibre"], ["fibre", "textiles"], ["textiles", "clothes"], ["fert", "wheat"], ["power", "electricity"], ["electricity", "chips"],
	["electricity", "cloud"], ["chips", "phones"], ["chips", "servers"], ["servers", "cloud"], ["cloud", "ai"],
];
const STEP_MS = 380;

export function startEchonomy() {
	const readout = document.getElementById("echonomy-readout");
	const nodes = {};
	const paths = supplies.map(([from, to]) => {
		const [, x1, y1] = industries[from];
		const [, x2, y2] = industries[to];
		const path = draw("path", { d: `M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}` });
		document.getElementById("links").append(path);
		return { from, to, path };
	});
	let timers = [];

	function shock(start) {
		timers.forEach(clearTimeout);
		timers = [];
		document.querySelectorAll("#echonomy-demo .is-hit").forEach((element) => element.classList.remove("is-hit"));

		// Walk outward one step at a time: the direct buyers first, then their buyers
		const steps = new Map([[start, 0]]);
		const queue = [start];
		while (queue.length > 0) {
			const from = queue.shift();
			for (const link of paths.filter((item) => item.from === from)) {
				timers.push(setTimeout(() => link.path.classList.add("is-hit"), (steps.get(from) + 0.5) * STEP_MS));
				if (steps.has(link.to)) continue;
				steps.set(link.to, steps.get(from) + 1);
				queue.push(link.to);
			}
		}
		for (const [name, step] of steps) timers.push(setTimeout(() => nodes[name].classList.add("is-hit"), step * STEP_MS));

		const [last, distance] = [...steps].at(-1);
		const name = industries[start][0];
		readout.textContent = distance === 0
			? `${name} stops. Nothing else on this small map depends on it.`
			: `${name} stops. ${steps.size - 1} of the others ${steps.size === 2 ? "depends" : "depend"} on it. The furthest: ${industries[last][0]}, ${distance} ${distance === 1 ? "step" : "steps"} away.`;
	}

	for (const [id, [name, x, y]] of Object.entries(industries)) {
		nodes[id] = draw("g", { class: "industry", "aria-label": `Stop ${name}` },
			draw("circle", { class: "touch", cx: x, cy: y + 6, r: 26 }), draw("circle", { cx: x, cy: y, r: 9 }), draw("text", { x, y: y + 27 }, name));
		onPress(nodes[id], () => shock(id));
		document.getElementById("industries").append(nodes[id]);
	}
	return () => shock("gas");
}

/* ---------- One For All: two gates, one set of rules ---------- */

export function startOFA() {
	const demo = document.getElementById("ofa-demo");
	const visitor = document.getElementById("visitor");
	const gates = [document.getElementById("gate-1"), document.getElementById("gate-2")];
	const readout = document.getElementById("ofa-readout");
	const signs = { jonin: "上", civilian: "民", stranger: "？" };
	const START = 45, GATE_1 = 85, GATE_2 = 255, END = 432, GROUND = 172;

	const point = (x, y = GROUND) => ({ transform: `translate(${x}px, ${y}px)` });

	function visit() {
		const choice = (name) => demo.querySelector(`input[name=${name}]:checked`).value;
		const [who, what, route] = [choice("who"), choice("what"), choice("route")];
		const isAllowed = who === "jonin" || (who === "civilian" && what === "read");
		const sneaks = route === "sneak";
		visitor.querySelector("text").textContent = signs[who];
		gates.forEach((gate) => gate.classList.remove("is-closed"));

		const way = sneaks ? [point(START), point(90, 40), point(230, 40), point(GATE_2)] : [point(START), point(GATE_1)];
		if (isAllowed) way.push(point(END));
		else if (sneaks) way.push(point(GATE_2 - 22));
		else way.push(point(GATE_1 - 22));

		visitor.getAnimations().forEach((animation) => animation.cancel());
		const walk = visitor.animate(way, { duration: isAllowed || sneaks ? 1500 : 700, easing: "ease-in-out", fill: "forwards" });
		readout.textContent = "...";
		walk.onfinish = () => {
			const reason = who === "stranger" ? "Not a member of this project." : "Civilians may read, not write.";
			if (isAllowed && sneaks) readout.textContent = "Past the API, but the database asked again. Allowed anyway, so it opened.";
			else if (isAllowed) readout.textContent = "Both gates opened.";
			else {
				gates[sneaks ? 1 : 0].classList.add("is-closed");
				readout.textContent = sneaks ? `Got past the API. The database has the same rules. ${reason}` : `Stopped at the first gate. ${reason}`;
			}
		};
	}
	demo.addEventListener("change", visit);
}
