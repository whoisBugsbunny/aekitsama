// The cover opens on click, scroll, swipe up or a key press.

const SWIPE_DISTANCE = 40;
const shutter = document.getElementById("shutter");
const cover = document.getElementById("shutter-cover");
const stage = document.getElementById("stage");

function setOpen(open) {
	shutter.classList.toggle("is-open", open);
	cover.inert = open;
	stage.inert = !open;
	sessionStorage.setItem("shutter-open", open ? "yes" : "no");
}

export function startShutter() {
	// Skip the cover for returning visitors and for links straight to a page, such as /#work.
	setOpen(sessionStorage.getItem("shutter-open") === "yes" || location.hash.length > 1);

	cover.addEventListener("click", () => setOpen(true));
	document.getElementById("shutter-close").addEventListener("click", () => setOpen(false));

	cover.addEventListener("wheel", (event) => {
		if (event.deltaY > 0) setOpen(true);
	}, { passive: true });

	let touchStart = 0;
	cover.addEventListener("touchstart", (event) => {
		touchStart = event.touches[0].clientY;
	}, { passive: true });
	cover.addEventListener("touchend", (event) => {
		if (touchStart - event.changedTouches[0].clientY > SWIPE_DISTANCE) setOpen(true);
	});

	addEventListener("keydown", (event) => {
		if (event.key === "ArrowDown" && !cover.inert) setOpen(true);
	});
}
