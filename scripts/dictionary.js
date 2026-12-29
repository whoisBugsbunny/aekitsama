// Point at a Japanese word to see how it is read and what it means,
// like the pop-up dictionaries people use to learn from anime and manga.

import { getLine } from "./subtitles.js";

// word: [reading, meaning]
const words = {
	アエキトサマ: ["aekitosama", "aekitsama, the name of this site"],
	第一話: ["だいいちわ", "daiichiwa", "episode one"],
	第二話: ["だいにわ", "dainiwa", "episode two"],
	設計: ["せっけい", "sekkei", "design, architecture"],
	手作り: ["てづくり", "tezukuri", "made by hand"],
	幕間: ["まくあい", "makuai", "the break between two acts"],
	落書き: ["らくがき", "rakugaki", "a doodle"],
	番外編: ["ばんがいへん", "bangaihen", "a side story, outside the main one"],
	航時機: ["こうじき", "koujiki", "the time machine from Kiteretsu Daihyakka"],
	宇宙: ["うちゅう", "uchuu", "space, the universe"],
	つづく: ["tsuzuku", "to be continued"],
	カタカタカタ: ["katakata", "the sound of typing"],
	ただの: ["tada no", "just a, an ordinary"],
	男: ["おとこ", "otoko", "a man"],
	いた: ["ita", "there was"],
	そして: ["soshite", "and then"],
	ウェブ: ["webu", "the web"],
	出会った: ["であった", "deatta", "met by chance"],
	作った: ["つくった", "tsukutta", "made"],
	決めた: ["きめた", "kimeta", "decided"],
	人間: ["にんげん", "ningen", "a human"],
	銀行: ["ぎんこう", "ginkou", "a bank"],
	一つ: ["ひとつ", "hitotsu", "one thing"],
	二つ: ["ふたつ", "futatsu", "two things"],
	壊れても: ["こわれても", "kowaretemo", "even if it breaks"],
	サイト: ["saito", "a website"],
	止まらない: ["とまらない", "tomaranai", "does not stop"],
	止まる: ["とまる", "tomaru", "to stop"],
	ガス: ["gasu", "gas"],
	次: ["つぎ", "tsugi", "next"],
	誰: ["だれ", "dare", "who"],
	鍵: ["かぎ", "kagi", "a key"],
	門: ["もん", "mon", "a gate"],
	白: ["しろ", "shiro", "white"],
	番: ["ばん", "ban", "a turn"],
	一手: ["いって", "itte", "one move in chess or shogi"],
	二手: ["にて", "nite", "two moves"],
	三手: ["さんて", "sante", "three moves"],
	詰み: ["つみ", "tsumi", "checkmate"],
	穴: ["あな", "ana", "a hole"],
	いい: ["ii", "good, enough"],
	星: ["ほし", "hoshi", "a star"],
	昔: ["むかし", "mukashi", "long ago"],
	光: ["ひかり", "hikari", "light"],
	無: ["む", "mu", "nothing"],
	詰: ["つめ", "tsume", "checkmate"],
	分: ["ぶん", "bun", "to divide, as in 分身, a clone"],
	兎: ["うさぎ", "usagi", "a rabbit"],
	火: ["ひ", "hi", "fire"],
	影真似の術: ["かげまねのじゅつ", "kagemane no jutsu", "the shadow imitation technique"],
	影: ["かげ", "kage", "a shadow"],
	小: ["しょう", "shou", "small"],
	亥: ["い", "i", "the Boar of the zodiac"],
	午: ["うま", "uma", "the Horse of the zodiac"],
	寅: ["とら", "tora", "the Tiger of the zodiac"],
	が: ["ga", "marks who or what does it"],
	は: ["wa", "marks what the sentence is about"],
	の: ["no", "of, 's"],
	に: ["ni", "marks who was met"],
	と: ["to", "with"],
	だ: ["da", "is"],
	で: ["de", "with, by"],
};
const byLength = Object.keys(words).sort((a, b) => b.length - a.length);
const card = document.getElementById("word-card");
let shown = null;

/** Cuts a text into known words, longest first, and wraps each one so it can be pointed at. */
function markWords(node) {
	const parts = document.createDocumentFragment();
	let rest = node.textContent;
	while (rest) {
		const word = byLength.find((item) => rest.startsWith(item));
		if (word) {
			const mark = document.createElement("span");
			mark.className = "word";
			mark.dataset.word = word;
			mark.textContent = word;
			parts.append(mark);
		} else {
			parts.append(rest[0]);
		}
		rest = rest.slice(word?.length ?? 1);
	}
	node.replaceWith(parts);
}

function hide() {
	if (shown) card.hidePopover();
	shown = null;
}

function show(mark) {
	if (mark === shown) return;
	hide();
	shown = mark;
	const entry = words[mark.dataset.word];
	card.querySelector(".card-word").textContent = mark.dataset.word;
	card.querySelector(".card-reading").textContent = entry.slice(0, -1).join(" · ");
	card.querySelector(".card-meaning").textContent = entry.at(-1);
	const box = mark.closest(".narration");
	const line = box && (box.dataset.mean ?? getLine(box.closest("[data-line]").dataset.line));
	card.querySelector(".card-line").textContent = line ? `“${line}”` : "";
	card.showPopover();

	const place = mark.getBoundingClientRect();
	const { offsetWidth: width, offsetHeight: height } = card;
	const left = Math.min(Math.max(place.left + place.width / 2 - width / 2, 12), innerWidth - width - 12);
	const below = place.bottom + 10;
	card.style.left = `${left}px`;
	card.style.top = `${below + height < innerHeight - 8 ? below : Math.max(place.top - height - 10, 8)}px`;
}

export function startDictionary() {
	if (!card.showPopover) return; // very old browsers simply do not get the pop-up
	for (const element of document.querySelectorAll('[lang="ja"]')) {
		if (element.closest("svg, .stamp-flash")) continue;
		const title = element.closest(".cover-title");
		if (title) {
			for (const letter of title.children) Object.assign(letter.dataset, { word: "アエキトサマ" });
			continue;
		}
		const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
		const texts = [];
		while (walker.nextNode()) if (!walker.currentNode.parentElement.closest("rt, rp, .word")) texts.push(walker.currentNode);
		texts.forEach(markWords);
	}
	for (const box of document.querySelectorAll(".narration")) box.tabIndex = 0;

	document.addEventListener("pointerover", (event) => {
		const mark = event.target.closest?.("[data-word]");
		if (mark) show(mark);
		else hide();
	});
	document.addEventListener("focusin", (event) => {
		if (event.target.matches(".narration")) show(event.target.querySelector(".word"));
	});
	addEventListener("scroll", hide, { passive: true });
	document.addEventListener("click", (event) => { if (event.pointerType === "mouse") hide(); });
}
