// Three chess puzzles. The first is easy, the other two are the ends of famous real games.
// Wrong moves are played, mocked and taken back.

import { config } from "./config.js";
import { appear, isCalm, vanish, write } from "./motion.js";

// Capital letters are White. "moves" are White's moves and the answers in turn.
const puzzles = [
	{
		board: ["rnbqk..r", "pppp.ppp", ".....n..", "..b.p..Q", "..B.P...", "........", "PPPP.PPP", "RNB.K.NR"],
		moves: ["h5-f7"],
		story: "I hold the chess title of BM. Blunder Master. I just played knight to f6. You have White, and one move is enough.",
		firstMiss: "So I am not the only BM here.",
		hint: "The queen. On f7. I am telling you the answer, and I am losing on purpose.",
		answers: [],
		win: "Queen takes f7, checkmate.",
	},
	{
		board: ["....kb.r", "p..n.ppp", "....q...", "....p.B.", "....P...", ".Q......", "PPP..PPP", "..KR...."],
		moves: ["b3-b8", "d7-b8", "d1-d8"],
		story: "Paris, 1858. Paul Morphy sits in a box at the opera and plays against a duke and a count. White mates in two.",
		firstMiss: "Morphy would have gone back to watching the opera.",
		hint: "Give her away. Queen to b8, and then the rook ends it on d8.",
		answers: ["You gave me the queen, and I have to take her. Oh no."],
		win: "Checkmate, exactly like Morphy. He needed 17 moves for the whole game.",
	},
	{
		board: ["rnb.kb.r", "pp...ppp", "..p.....", "....q...", "....n...", "...Q....", "PPPB.PPP", "..KR.BNR"],
		moves: ["d3-d8", "e8-d8", "d2-g5", "d8-c7", "g5-d8"],
		story: "Vienna, 1910. Réti against Tartakower, and the opening is barely over. White mates in three.",
		firstMiss: "Tartakower is breathing again.",
		hint: "Queen to d8. Then the bishop on g5 gives check together with the rook.",
		answers: ["My king has to take her. Why do I feel cold?", "Two checks at once. I can only run."],
		win: "Checkmate in eleven moves, and Tartakower was a real master. Now I feel much better.",
	},
];

const SIGNS = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const NAMES = { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" };
const TEXT_STYLE = "\uFE0E"; // stops phones from drawing the pawn as an emoji

// What he says about a wrong move. {piece} becomes the name of the piece.
const jokes = {
	rightSquare: ["Right square, wrong piece. So close that it hurts.", "Good address, wrong visitor."],
	queenLost: ["Thank you for the queen. I accept.", "You gave me a queen? Even I do not blunder that fast."],
	queenTakes: ["You took a pawn. There was a king right there.", "Free pawn! It only cost you the win."],
	queen: ["Right piece. Wrong everything else.", "The queen is on holiday now, I see."],
	king: ["You moved your king. While you were winning. Respect.", "Your king went for a walk. Mine is still alive, thanks."],
	knight: ["A horse. I also panic and move the horse.", "Nice horse. Wrong movie."],
	pawn: ["A pawn move. My king is laughing.", "Slow and steady loses this one."],
	other: ["Bold. Wrong, but bold.", "My king made tea while you played that."],
	illegal: ["That is not how a {piece} moves. Are you sure you are not me?", "Illegal. The {piece} has called a lawyer.", "New rules? I like it. Still no."],
};
const FALLS_ASLEEP = "Four tries. Shikamaru fell asleep watching this. What a drag.";
const TITLE_LOST = "Nine. I hereby give you my title. You are the Blunder Master now.";

const toIndex = (name) => "abcdefgh".indexOf(name[0]) + (8 - name[1]) * 8;
const toName = (index) => `${"abcdefgh"[index % 8]}${8 - Math.floor(index / 8)}`;
const isWhite = (piece) => piece !== "." && piece === piece.toUpperCase();
const isBlack = (piece) => piece !== "." && piece === piece.toLowerCase();

export function startChess({ onMate }) {
	const board = document.getElementById("board");
	const readout = document.getElementById("chess-readout");
	const story = document.getElementById("chess-story");
	const nextButton = document.getElementById("chess-next");
	const squares = [];
	const told = {};
	let number = 0;
	let puzzle;
	let pieces; // 64 letters, from a8 to h1
	let step; // how many moves of the solution have been played
	let tries;
	let picked = null;
	let last = null;
	let isWaiting = false; // while Black thinks, and after the mate
	let undo = null; // puts a wrong move back, while there is one on the board

	function draw() {
		squares.forEach((square, index) => {
			const piece = pieces[index];
			const sign = document.createElement("span");
			if (piece !== ".") {
				sign.textContent = SIGNS[piece.toLowerCase()] + TEXT_STYLE;
				sign.className = isWhite(piece) ? "white" : "black";
			}
			square.replaceChildren(sign);
			square.classList.toggle("is-picked", index === picked);
			square.classList.toggle("is-last", index === last);
			const owner = isWhite(piece) ? "white" : "black";
			square.setAttribute("aria-label", piece === "." ? toName(index) : `${toName(index)}, ${owner} ${NAMES[piece.toLowerCase()]}`);
		});
	}

	/** Lets the piece on a square arrive from another square. */
	function slide(from, to, taken) {
		if (isCalm) return;
		const size = squares[0].offsetWidth;
		const [x, y] = [((from % 8) - (to % 8)) * size, (Math.floor(from / 8) - Math.floor(to / 8)) * size];
		const square = squares[to];
		square.classList.add("is-moving");
		const travel = square.firstElementChild.animate(
			[{ transform: `translate(${x}px, ${y}px)` }, { transform: `translate(${x * 0.5}px, ${y * 0.5 - 10}px) scale(1.18)` }, { transform: "none" }],
			{ duration: config.pieceMoves * 1000, easing: "ease-in-out" },
		);
		travel.finished.finally(() => square.classList.remove("is-moving"));
		if (!taken) return;
		// The piece that was there gets knocked off the board
		taken.classList.add("is-taken");
		square.append(taken);
		taken.animate([{ transform: "none", opacity: 1 }, { transform: "translate(26px, -34px) rotate(110deg) scale(0.6)", opacity: 0 }], { duration: 420, delay: config.pieceMoves * 650, easing: "ease-in", fill: "both" })
			.finished.finally(() => taken.remove());
	}

	function move(from, to) {
		const taken = pieces[to] === "." ? null : squares[to].firstElementChild;
		pieces[to] = pieces[from];
		pieces[from] = ".";
		last = to;
		draw();
		slide(from, to, taken);
	}

	/** Puts the pieces down one after the other, like setting up a board. */
	function deal() {
		board.classList.add("is-set");
		if (isCalm) return;
		squares.forEach((square, index) => {
			if (pieces[index] === ".") return;
			const order = (index % 8) + Math.floor(index / 8);
			square.firstElementChild.animate([{ opacity: 0, transform: "translateY(-46px) scale(1.4)" }, { opacity: 1, transform: "none" }], { duration: 340, delay: order * 38, easing: "cubic-bezier(0.3, 1.4, 0.5, 1)", fill: "backwards" });
		});
	}

	/** Can the piece on one square go to another? Checks how it moves and what stands in its way. */
	function canMove(from, to) {
		const piece = pieces[from].toLowerCase();
		const [dx, dy] = [(to % 8) - (from % 8), Math.floor(to / 8) - Math.floor(from / 8)];
		const [x, y] = [Math.abs(dx), Math.abs(dy)];
		if (piece === "n") return x * y === 2;
		if (piece === "k") return Math.max(x, y) === 1;
		if (piece === "p") {
			const ahead = isWhite(pieces[from]) ? -1 : 1;
			if (pieces[to] !== ".") return x === 1 && dy === ahead;
			const isAtHome = Math.floor(from / 8) === (ahead === -1 ? 6 : 1);
			return x === 0 && (dy === ahead || (dy === 2 * ahead && isAtHome && pieces[from + 8 * ahead] === "."));
		}
		const isStraight = x === 0 || y === 0;
		const isDiagonal = x === y;
		if (!(piece === "q" ? isStraight || isDiagonal : piece === "r" ? isStraight : isDiagonal)) return false;
		const stride = Math.sign(dx) + Math.sign(dy) * 8;
		for (let square = from + stride; square !== to; square += stride) if (pieces[square] !== ".") return false;
		return true;
	}

	/** Picks a joke that fits the move, and does not repeat one until all were used. */
	function mock(from, to, isLegal) {
		tries += 1;
		if (tries === 1) return puzzle.firstMiss;
		if (tries === 4) return FALLS_ASLEEP;
		if (tries === 6) return puzzle.hint;
		if (tries === 9) return TITLE_LOST;

		const piece = pieces[from].toLowerCase();
		let kind = { q: "queen", k: "king", n: "knight", p: "pawn" }[piece] ?? "other";
		if (!isLegal) kind = "illegal";
		else if (toName(to) === puzzle.moves[step].slice(3)) kind = "rightSquare";
		else if (piece === "q") {
			const taken = pieces[to];
			[pieces[to], pieces[from]] = [pieces[from], "."]; // look at the board as it would be
			const isLost = pieces.some((other, square) => isBlack(other) && canMove(square, to));
			[pieces[from], pieces[to]] = [pieces[to], taken];
			if (isLost) kind = "queenLost";
			else if (taken !== ".") kind = "queenTakes";
		}
		told[kind] = (told[kind] ?? -1) + 1;
		return jokes[kind][told[kind] % jokes[kind].length].replace("{piece}", NAMES[piece]);
	}

	/** Shows the wrong move for a moment, then puts everything back. */
	function playAndUndo(from, to) {
		const before = [...pieces];
		const lastBefore = last;
		move(from, to);
		squares[to].classList.add("is-wrong");
		const timer = setTimeout(() => undo(), config.wrongMoveStays * 1000);
		undo = () => {
			clearTimeout(timer);
			pieces = before;
			last = lastBefore;
			squares[to].classList.remove("is-wrong");
			undo = null;
			draw();
			slide(to, from);
		};
	}

	function finish() {
		isWaiting = true;
		squares[pieces.indexOf("k")].classList.add("is-mated");
		const count = tries === 0 ? "First try." : `Only ${tries} wrong ${tries === 1 ? "move" : "moves"} on the way.`;
		write(readout, `${puzzle.win} ${count}`);
		if (number === 0) onMate();
		const isEnd = number === puzzles.length - 1;
		nextButton.textContent = isEnd ? "Play them again" : number === 0 ? "Too easy? Try a real one" : "One more, the hardest";
		appear(nextButton, 1.1); // after the words
	}

	function playRight(from, to) {
		move(from, to);
		step += 1;
		if (step === puzzle.moves.length) {
			finish();
			return;
		}
		isWaiting = true;
		write(readout, puzzle.answers[(step - 1) / 2]);
		setTimeout(() => {
			move(...puzzle.moves[step].split("-").map(toIndex));
			step += 1;
			isWaiting = false;
		}, config.blackThinks * 1000);
	}

	function press(index) {
		if (isWaiting) return;
		undo?.(); // no waiting: the next click takes a wrong move back at once
		if (isWhite(pieces[index])) {
			picked = picked === index ? null : index;
			write(readout, picked === null ? "Pick a piece, then a square." : `The ${NAMES[pieces[index].toLowerCase()]} on ${toName(index)}. Where to?`);
		} else if (picked !== null) {
			const from = picked;
			picked = null;
			draw();
			if (`${toName(from)}-${toName(index)}` === puzzle.moves[step]) playRight(from, index);
			else {
				const isLegal = canMove(from, index);
				write(readout, mock(from, index, isLegal));
				if (isLegal) playAndUndo(from, index);
			}
			return; // a move draws the board itself
		}
		draw();
	}

	function open(index) {
		number = index;
		puzzle = puzzles[number];
		pieces = [...puzzle.board.join("")];
		[step, tries, picked, last, isWaiting, undo] = [0, 0, null, null, false, null];
		squares.forEach((square) => square.classList.remove("is-mated", "is-wrong"));
		write(story, puzzle.story);
		write(readout, "Pick a piece, then a square.");
		document.querySelectorAll("#chess .narration").forEach((box, i) => { box.hidden = i !== number; });
		draw();
	}

	async function openNext() {
		vanish(nextButton);
		if (!isCalm) {
			const old = squares.map((square, index) => square.firstElementChild.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(20px) scale(0.7)" }], { duration: 200, delay: (index % 8) * 18, easing: "ease-in", fill: "forwards" }));
			await Promise.all(old.map((animation) => animation.finished));
		}
		open((number + 1) % puzzles.length);
		deal();
	}

	for (let index = 0; index < 64; index++) {
		const square = document.createElement("button");
		square.className = "square";
		square.classList.toggle("is-dark", (index + Math.floor(index / 8)) % 2 === 1);
		square.tabIndex = index === 31 ? 0 : -1; // Tab enters the board once, then the arrow keys move
		square.addEventListener("click", () => press(index));
		squares.push(square);
		board.append(square);
	}
	board.addEventListener("keydown", (event) => {
		const stride = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[event.key];
		const next = squares.indexOf(document.activeElement) + (stride ?? 0);
		if (!stride || next < 0 || next > 63) return;
		event.preventDefault();
		squares[next].focus();
	});
	nextButton.addEventListener("click", openNext);
	open(0);
	new IntersectionObserver(([entry], observer) => {
		if (!entry.isIntersecting) return;
		observer.disconnect();
		setTimeout(deal, isCalm ? 0 : 500); // set up the first puzzle when someone arrives
	}, { threshold: 0.4 }).observe(board);
}
