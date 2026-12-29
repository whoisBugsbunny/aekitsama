// Starts what you see first. The rest of the book is in pages.js and comes right after it.

import { startCover } from "./cover.js";
import { startCursor } from "./cursor.js";
import { startEntrances } from "./motion.js";
import { isFound, reveal } from "./secrets.js";
import { startSubtitles } from "./subtitles.js";

// Panels are only hidden before their entrance when the scripts work. Without them everything is simply there.
document.documentElement.classList.add("is-ready");
startEntrances();
startCursor();
startSubtitles({ onOff: () => reveal("subtitles", "No subtitles? Respect.") });
const cover = startCover({
	onHole: () => reveal("swallow", "Death by black hole. Neil wrote a whole book about this.", 5),
	onGlasses: () => reveal("glasses", isFound("glasses") ? "" : "Just as I calculated."),
});

// The first picture comes first. Everything further down is already on its way, but waits until that is on the screen.
const pages = import("./pages.js");
await new Promise((resolve) => { requestAnimationFrame(() => setTimeout(resolve)); });
(await pages).startPages(cover);

console.log("%cアエキトサマ", "font-size:40px;font-weight:900;color:#e4312b");
console.log("Hello, fellow bug hunter. You can type these anywhere on the page: katon, bunshin, galvan.");
