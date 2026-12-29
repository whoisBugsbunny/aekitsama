// Fills the background with squares so the grid always covers the whole screen.

export const SQUARE_SIZE = 50; // same as --square in layout.css
const grid = document.getElementById("grid");
let columns = 0;

function drawGrid() {
	columns = Math.floor(grid.clientWidth / SQUARE_SIZE);
	const rows = Math.ceil(grid.clientHeight / SQUARE_SIZE);
	const squares = Array.from({ length: columns * rows }, () => {
		const square = document.createElement("div");
		square.className = "grid-square";
		return square;
	});
	grid.replaceChildren(...squares);
}

/** The square at a position, or undefined when it is off the grid. */
export function getSquare(column, row) {
	if (column < 0 || column >= columns || row < 0) return undefined;
	return grid.children[row * columns + column];
}

export function startGrid() {
	drawGrid();

	let resizeTimer;
	addEventListener("resize", () => {
		clearTimeout(resizeTimer);
		resizeTimer = setTimeout(drawGrid, 200);
	});
}
