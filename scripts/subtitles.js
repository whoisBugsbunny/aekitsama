// The site has subtitles, like anime. Each part of the page has a line, shown when you reach it.
// Subtitles can be English, Hindi, or off. Off is the goal.

const lines = {
	cover: ["Just a regular guy. Then he met the web.", "बस एक आम लड़का। फिर वेब से मुलाक़ात हुई।"],
	work: ["Built with AI. The decisions were human.", "AI के साथ बनाया। फ़ैसले इंसानों ने लिए।"],
	ttrated: ["One bank breaks. The site does not stop.", "एक बैंक टूटे, तो भी साइट नहीं रुकती।"],
	echonomy: ["The gas stops. Who feels it next?", "गैस रुक गई। अगला कौन?"],
	ofa: ["One key. Two gates.", "चाबी एक। दरवाज़े दो।"],
	chess: ["White to move. One is enough.", "सफ़ेद की चाल। एक ही काफ़ी है।"],
	hand: ["From here on, every line was typed by hand.", "यहाँ से हर लाइन हाथ से लिखी है।"],
	extras: ["And these are the AI's doodles.", "और ये AI की बनाई हुई हैं।"],
	sky: ["Starlight is old light.", "तारों की रोशनी पुरानी रोशनी है।"],
	contact: ["The next chapter needs you.", "अगले अध्याय में आपकी ज़रूरत है।"],
};
const languages = ["en", "hi", "off"];
const names = { en: "English", hi: "हिन्दी", off: "off" };

const root = document.documentElement;
const bar = document.getElementById("subtitle");
const button = document.getElementById("subtitle-button");
let current = "cover";
let secretTimer;
let fadeTimer;

const SHOW_MS = 3200;
const READ_MS = 800; // after this, scrolling or pressing something removes the line
let shownAt = 0;

function show(text, language) {
	if (bar.textContent === text) return;
	bar.classList.add("is-changing");
	clearTimeout(fadeTimer);
	fadeTimer = setTimeout(() => bar.classList.add("is-over"), SHOW_MS); // like in anime, a line does not stay forever
	setTimeout(() => {
		bar.textContent = text;
		bar.lang = language;
		bar.classList.remove("is-changing", "is-over");
		shownAt = performance.now();
	}, 200);
}

/** The translation of a part, in the chosen language. With subtitles off it is English. */
export const getLine = (part) => lines[part][root.dataset.subtitles === "hi" ? 1 : 0];

function showCurrent() {
	const language = root.dataset.subtitles;
	if (language !== "off") show(lines[current][languages.indexOf(language)], language);
}

/** Shows a line for a few seconds, even when subtitles are off. */
export function say(text, seconds = 3.5) {
	clearTimeout(secretTimer);
	bar.classList.add("is-secret");
	show(text, "en");
	secretTimer = setTimeout(() => {
		bar.classList.remove("is-secret");
		showCurrent();
	}, seconds * 1000);
}

function setLanguage(language) {
	root.dataset.subtitles = language;
	button.querySelector("b").textContent = names[language];
	localStorage.setItem("subtitles", language);
	showCurrent();
}

export function startSubtitles({ onOff }) {
	const saved = localStorage.getItem("subtitles");
	setLanguage(languages.includes(saved) ? saved : "en");
	button.addEventListener("click", () => {
		const next = languages[(languages.indexOf(root.dataset.subtitles) + 1) % languages.length];
		setLanguage(next);
		if (next === "off") onOff();
	});

	for (const type of ["wheel", "touchmove", "pointerdown", "keydown"]) {
		addEventListener(type, () => {
			if (!bar.classList.contains("is-secret") && performance.now() - shownAt > READ_MS) bar.classList.add("is-over");
		}, { passive: true });
	}

	// The line belongs to whatever crosses the middle of the screen. Inner parts win over the whole chapter.
	const parts = [...document.querySelectorAll("[data-line]")];
	const crossing = new Set();
	const observer = new IntersectionObserver((entries) => {
		for (const entry of entries) entry.isIntersecting ? crossing.add(entry.target) : crossing.delete(entry.target);
		const part = parts.findLast((item) => crossing.has(item));
		if (part) current = part.dataset.line;
		if (part && !bar.classList.contains("is-secret")) showCurrent();
	}, { rootMargin: "-50% 0px -49% 0px" });
	parts.forEach((part) => observer.observe(part));
}
