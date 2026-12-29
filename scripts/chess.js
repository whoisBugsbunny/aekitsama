// Scholar's mate, one move before the end: 1. e4 e5 2. Bc4 Bc5 3. Qh5 Nf6. White plays Qxf7#.

const POSITION = [
	"rnbqk..r",
	"pppp.ppp",
	".....n..",
	"..b.p..Q",
	"..B.P...",
	"........",
	"PPPP.PPP",
	"RNB.K.NR",
];
const SIGNS = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const NAMES = { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" };
const TEXT_STYLE = "\uFE0E"; // stops phones from drawing the pawn as an emoji
const misses = [
	"Legal, maybe. But he escapes. Look at f7.",
	"What a drag. Try the queen.",
	"Even I would not play that. The bishop guards f7, so...",
];

export function startChess({ onMate }) {
	const board = document.getElementById("board");
	const readout = document.getElementById("chess-readout");
	const rows = POSITION.map((row) => [...row]);
	const squares = [];
	let picked = null;
	let missCount = 0;
	let isOver = false;

	const nameOf = (index) => `${"abcdefgh"[index % 8]}${8 - Math.floor(index / 8)}`;
	const pieceAt = (index) => rows[Math.floor(index / 8)][index % 8];
	const isWhite = (piece) => piece !== "." && piece === piece.toUpperCase();

	function draw() {
		squares.forEach((square, index) => {
			const piece = pieceAt(index);
			const sign = document.createElement("span");
			if (piece !== ".") {
				sign.textContent = SIGNS[piece.toLowerCase()] + TEXT_STYLE;
				sign.className = isWhite(piece) ? "white" : "black";
			}
			square.replaceChildren(sign);
			square.classList.toggle("is-picked", index === picked);
			const owner = isWhite(piece) ? "white" : "black";
			square.setAttribute("aria-label", piece === "." ? nameOf(index) : `${nameOf(index)}, ${owner} ${NAMES[piece.toLowerCase()]}`);
		});
	}

	function press(index) {
		if (isOver) return;
		if (isWhite(pieceAt(index))) {
			picked = picked === index ? null : index;
			readout.textContent = picked === null ? "Pick a piece, then a square." : `The ${NAMES[pieceAt(index).toLowerCase()]} on ${nameOf(index)}. Where to?`;
		} else if (picked !== null) {
			if (nameOf(picked) === "h5" && nameOf(index) === "f7") {
				rows[1][5] = "Q";
				rows[3][7] = ".";
				isOver = true;
				squares[4].classList.add("is-mated");
				readout.textContent = "Queen takes f7, checkmate. I told you: Blunder Master.";
				onMate();
			} else {
				readout.textContent = misses[Math.min(missCount++, misses.length - 1)];
			}
			picked = null;
		}
		draw();
	}

	for (let index = 0; index < 64; index++) {
		const square = document.createElement("button");
		square.className = "square";
		square.classList.toggle("is-dark", (index + Math.floor(index / 8)) % 2 === 1);
		square.tabIndex = index === 31 ? 0 : -1; // Tab enters on the queen, then the arrow keys move
		square.addEventListener("click", () => press(index));
		squares.push(square);
		board.append(square);
	}
	board.addEventListener("keydown", (event) => {
		const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[event.key];
		const next = squares.indexOf(document.activeElement) + (move ?? 0);
		if (!move || next < 0 || next > 63) return;
		event.preventDefault();
		squares[next].focus();
	});
	draw();
}
