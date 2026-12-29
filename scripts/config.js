// Settings you can change without touching the rest of the code. Save, reload, done.
// All times are in seconds.
export const config = {
	/* How the site starts for a first-time visitor */
	startLanguage: "en", // subtitles: "en", "hi" or "off"
	startTime: "day", // "day" or "night"

	/* The mouse */
	customCursor: "arrow", // "pen" (a manga artist's pen), "arrow" (an ink arrow) or "off" (the normal one)
	showCursorShadow: true, // false: the shadow is only there while the ninja is after it

	/* Subtitles */
	subtitleStays: 3.2, // how long a line stays on screen
	subtitleReads: 0.8, // after this, scrolling already removes it

	/* Shadow possession */
	shadowWaits: 5, // how long someone must stand still
	shadowCreeps: 2, // how long the shadow needs to reach the mouse
	shadowHolds: 4, // how long the mouse has to copy the ninja
	shadowOncePerVisit: true, // false: it comes back every time

	/* Shadow clones */
	clonePokes: 3, // clicks on the portrait
	cloneStays: 4.5,
	smokeTakes: 0.9,

	/* The bunny */
	bunnyEscapes: 2, // how often he runs before he lets you catch him
	bunnyShowsUp: 0.5, // chance that he looks over a panel, 0 to 1
	holeOpens: 0.9,
	holeCloses: 0.6,

	/* The Galvan */
	galvanImage: "", // your own picture instead of the drawing, for example "/art/galvan.png"
	galvanSize: 24, // pixels
	galvanHides: [4, 9], // when he looks around the edge: hidden for somewhere between these two
	galvanPeeks: 2.4, // and visible for this long
	galvanLaughs: 4.6, // how long the page stays tiny

	/* The time machine at the end of the page */
	timeMachine: true, // false: it is not there
	timeTravelTakes: 3.2, // how long the flight through the tunnel is

	/* The black hole */
	holeSwallows: 1.6, // how long it takes to eat the cover
	holeKeeps: 1.4, // how long everything stays gone

	/* Fire and chess */
	fireBurns: 1.7,
	wrongMoveStays: 1.1,
	blackThinks: 0.7,
	pieceMoves: 0.32,

	/* Texts that change are written word by word */
	wordEvery: 0.035,
};
