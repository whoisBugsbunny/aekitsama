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
const BACK_MS = 1100; // how long a wrong move stays on the board

// What he says about a wrong move. {tries} is how many there have been.
const jokes = {
	bishopTakesF7: ["Right square, wrong piece. So close that it hurts.", "The bishop again? He was supposed to guard, not to fight."],
	queenTakes: ["You took a pawn. There was a king right there.", "Free pawn! It only cost you the win."],
	queenLost: ["Thank you for the queen. I accept.", "You gave me a queen? Even I do not blunder that fast."],
	queen: ["Right piece. Now walk her toward the king, not away from him.", "The queen is on holiday now, I see."],
	king: ["You moved your king. In a mate in one. Respect.", "Your king went for a walk. Mine is still alive, thanks."],
	knight: ["A horse. I also panic and move the horse.", "Nice horse. Wrong movie."],
	pawn: ["A pawn move. My king is laughing.", "Slow and steady loses this one."],
	other: ["Bold. Wrong, but bold.", "My king made tea while you played that."],
	illegal: ["That is not how a {piece} moves. Are you sure you are not me?", "Illegal. The {piece} has called a lawyer.", "New rules? I like it. Still no."],
};
const milestones = {
	1: "So I am not the only BM here.",
	4: "Four tries. Shikamaru fell asleep watching this. What a drag.",
	6: "The queen. On f7. I am telling you the answer, and I am losing on purpose.",
	9: "Nine. I hereby give you my title. You are the Blunder Master now.",
};

export function startChess({ onMate }) {
	const board = document.getElementById("board");
	const readout = document.getElementById("chess-readout");
	const rows = POSITION.map((row) => [...row]);
	const squares = [];
	let picked = null;
	let tries = 0;
	let undo = null; // puts a wrong move back, while there is one on the board
	const told = {};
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

	/** Can this piece go there? Checks how it moves and what stands in its way. */
	function canMove(from, to) {
		const piece = pieceAt(from).toLowerCase();
		const [dx, dy] = [(to % 8) - (from % 8), Math.floor(to / 8) - Math.floor(from / 8)];
		const [x, y] = [Math.abs(dx), Math.abs(dy)];
		const isTaking = pieceAt(to) !== ".";
		if (piece === "n") return x * y === 2;
		if (piece === "k") return Math.max(x, y) === 1;
		if (piece === "p") {
			if (isTaking) return x === 1 && dy === -1;
			const isFirst = Math.floor(from / 8) === 6;
			return x === 0 && (dy === -1 || (dy === -2 && isFirst && pieceAt(from - 8) === "."));
		}
		const isStraight = x === 0 || y === 0;
		const isDiagonal = x === y;
		if (!(piece === "q" ? isStraight || isDiagonal : piece === "r" ? isStraight : isDiagonal)) return false;
		const step = Math.sign(dx) + Math.sign(dy) * 8;
		for (let square = from + step; square !== to; square += step) if (pieceAt(square) !== ".") return false;
		return true;
	}

	/** Picks the joke that fits the move, and does not repeat one until all were used. */
	function mock(from, to, isLegal) {
		tries += 1;
		if (milestones[tries]) return milestones[tries];
		const piece = pieceAt(from).toLowerCase();
		let kind = { q: "queen", k: "king", n: "knight", p: "pawn" }[piece] ?? "other";
		if (!isLegal) kind = "illegal";
		else if (nameOf(to) === "f7") kind = "bishopTakesF7";
		else if (piece === "q" && ["h7", "h6", "g6", "g4"].includes(nameOf(to))) kind = "queenLost";
		else if (piece === "q" && pieceAt(to) !== ".") kind = "queenTakes";
		told[kind] = (told[kind] ?? -1) + 1;
		return jokes[kind][told[kind] % jokes[kind].length].replace("{piece}", NAMES[piece]);
	}

	/** Shows the wrong move for a moment, then puts everything back. */
	function playAndUndo(from, to) {
		const before = rows.map((row) => [...row]);
		rows[Math.floor(to / 8)][to % 8] = pieceAt(from);
		rows[Math.floor(from / 8)][from % 8] = ".";
		squares[to].classList.add("is-wrong");
		const timer = setTimeout(() => undo(), BACK_MS);
		undo = () => {
			clearTimeout(timer);
			before.forEach((row, index) => { rows[index] = row; });
			squares[to].classList.remove("is-wrong");
			undo = null;
			draw();
		};
	}

	function press(index) {
		if (isOver) return;
		undo?.(); // no waiting: the next click takes the wrong move back at once
		if (isWhite(pieceAt(index))) {
			picked = picked === index ? null : index;
			readout.textContent = picked === null ? "Pick a piece, then a square." : `The ${NAMES[pieceAt(index).toLowerCase()]} on ${nameOf(index)}. Where to?`;
		} else if (picked !== null) {
			if (nameOf(picked) === "h5" && nameOf(index) === "f7") {
				rows[1][5] = "Q";
				rows[3][7] = ".";
				isOver = true;
				squares[4].classList.add("is-mated");
				readout.textContent = tries === 0
					? "Queen takes f7, checkmate. First try. You have done this to someone before."
					: `Queen takes f7, checkmate. It only took you ${tries + 1} tries.`;
				onMate();
			} else {
				const isLegal = canMove(picked, index);
				readout.textContent = mock(picked, index, isLegal);
				if (isLegal) playAndUndo(picked, index);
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
