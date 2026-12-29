import { startChess } from "./chess.js";
import { config } from "./config.js";
import { startCover } from "./cover.js";
import { startEchonomy, startOFA, startTTRated } from "./demos.js";
import { startAlien } from "./alien.js";
import { startCursor } from "./cursor.js";
import { startDictionary } from "./dictionary.js";
import { startFire } from "./fire.js";
import { changePage, startEntrances } from "./motion.js";
import { isFound, reveal } from "./secrets.js";
import { startShadow } from "./shadow.js";
import { startSky } from "./sky.js";
import { say, startSubtitles } from "./subtitles.js";
import { startTimeMachine } from "./timemachine.js";
import { listenForWords, startRabbit } from "./tricks.js";

// Panels are only hidden before their entrance when the scripts work. Without them everything is simply there.
document.documentElement.classList.add("is-ready");
startTimeMachine();
startEntrances();
startCursor();

// Panels are inked in when you reach them, and demos only move while you can see them
const ink = new IntersectionObserver((entries) => {
	for (const { target, isIntersecting } of entries) {
		if (!isIntersecting) continue;
		target.classList.add("is-inked");
		ink.unobserve(target);
	}
}, { rootMargin: "0px 0px -12% 0px" });
document.querySelectorAll(".panel").forEach((panel) => ink.observe(panel));

startTTRated();
const shockGas = startEchonomy();
startOFA();
let hasShocked = false;
const live = new IntersectionObserver((entries) => {
	for (const { target, isIntersecting } of entries) {
		target.classList.toggle("is-live", isIntersecting);
		if (isIntersecting && target.id === "echonomy-demo" && !hasShocked) {
			hasShocked = true;
			setTimeout(shockGas, 900); // one example, so it is clear what the map does
		}
	}
}, { threshold: 0.5 });
document.querySelectorAll(".demo, .interlude, .sky").forEach((part) => live.observe(part));

// Touch screens cannot point at things, so the panel in the middle of the screen gets its colours
if (matchMedia("(hover: none)").matches) {
	const middle = new IntersectionObserver((entries) => {
		for (const { target, isIntersecting } of entries) target.classList.toggle("is-alive", isIntersecting);
	}, { rootMargin: "-35% 0px -35% 0px" });
	document.querySelectorAll(".shot").forEach((shot) => middle.observe(shot));
}

// Marks the current chapter in the menu
const chapters = new IntersectionObserver((entries) => {
	for (const { target, isIntersecting } of entries) {
		document.querySelector(`.bar a[href="#${target.id}"]`).toggleAttribute("aria-current", isIntersecting);
	}
}, { rootMargin: "-50% 0px -49% 0px" });
for (const id of ["work", "by-hand", "contact"]) chapters.observe(document.getElementById(id));

startSubtitles({ onOff: () => reveal("subtitles", "No subtitles? Respect.") });
startChess({ onMate: () => reveal("mate", "Scholar's mate. Fastest way to lose a rapid game.") });
startRabbit();
startSky();
startShadow();
const abduct = startAlien();

const portrait = await startCover({
	onHole: () => reveal("swallow", "Death by black hole. Neil wrote a whole book about this.", 5),
	onGlasses: () => reveal("glasses", isFound("glasses") ? "" : "Just as I calculated."),
});
const castFire = startFire({ onChange: portrait.redraw });

startDictionary(); // last, so it also finds the seals

let pokes = 0;
function multiply() {
	pokes = 0;
	portrait.multiply();
	reveal("clones", "Shadow clones. Finally, enough hands for all these projects.");
}
document.getElementById("hero-button").addEventListener("click", () => {
	pokes += 1;
	if (pokes >= config.clonePokes) multiply();
});

listenForWords({ katon: castFire, bunshin: multiply, galvan: abduct });

const directionButton = document.getElementById("direction-button");
directionButton.addEventListener("click", () => {
	const isRightToLeft = !document.body.classList.contains("right-to-left");
	changePage("turn", () => {
		document.body.classList.toggle("right-to-left", isRightToLeft);
		directionButton.textContent = isRightToLeft ? "Back to left to right" : "Read it right to left";
		document.getElementById("work").scrollIntoView({ behavior: "instant" });
	});
	say(isRightToLeft ? "Now it is a real manga." : "Back to the comfortable way.");
});

console.log("%cアエキトサマ", "font-size:40px;font-weight:900;color:#e4312b");
console.log("Hello, fellow bug hunter. You can type these anywhere on the page: katon, bunshin, galvan.");
