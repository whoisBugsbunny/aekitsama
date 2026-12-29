// Fills the background with squares so the grid always covers the whole screen.

const SQUARE_SIZE = 50; // same as --square in layout.css
const grid = document.getElementById("grid");

function drawGrid() {
	const columns = Math.floor(grid.clientWidth / SQUARE_SIZE);
	const rows = Math.ceil(grid.clientHeight / SQUARE_SIZE);
	const squares = Array.from({ length: columns * rows }, () => {
		const square = document.createElement("div");
		square.className = "grid-square";
		return square;
	});
	grid.replaceChildren(...squares);
}

export function startGrid() {
	drawGrid();

	let resizeTimer;
	addEventListener("resize", () => {
		clearTimeout(resizeTimer);
		resizeTimer = setTimeout(drawGrid, 200);
	});
}
