// The bunny from Ankit's logo, redrawn in the two inks of this site:
// a man in a suit behind a rabbit mask, one ear up, one ear down.

const EARS = `
	<path class="ink-line paper" d="M57.6 9.8 C44 25 33 45 32 70 C31 100 34 125 40 148 L61 152 C71 125 76 95 72 62 C70 40 64 22 57.6 9.8Z" />
	<path class="red" d="M55 41 C45 55 38 85 40 115 C41 130 44 143 48 154 C56 135 62 105 61 75 C60 58 58 47 55 41Z" />
	<g class="bunny-ear">
		<path class="ink-line paper" d="M130 160 C122 130 120 105 130 82 C138 62 150 51 163 51 C182 53 197 78 197 94 C197 105 189 109 180 106 C172 103 166 96 160 91 C150 105 144 130 146 158Z" />
		<path class="red" d="M149 77 C139 92 133 122 136 156 L143 156 C144 128 150 107 160 91 C156 86 152 81 149 77Z" />
		<path class="ink" d="M149 77 C146 83 143 90 141 98 C147 90 152 87 159 91 C156 86 152 81 149 77Z" />
	</g>`;

const HAIR = `
	<path class="ink" d="M9 178 C6 158 8 144 12 136 L26 121 L40 134 L58 126 L72 108 L87 93 C98 98 112 98 124 106 L142 118 L155 121 L170 138 C169 152 168 164 163 182 L150 200 L22 200Z" />
	<path class="paper-line" d="M66 160 C68 140 88 122 122 118 M76 166 C82 146 100 134 124 131 M92 168 C100 152 112 146 126 144 M16 146 L28 134 M18 158 L32 145 M150 134 L161 146 M150 148 L160 159" />`;

const FACE = `
	<path class="paper-line" d="M25 143 C38 158 58 165 82 165 C108 165 131 161 151 150" />
	<path class="ink-line paper" d="M19 186 C8 180 0 186 2 197 C4 211 12 219 22 216Z M151 204 C160 195 169 198 167 209 C165 223 156 232 148 228Z" />
	<path class="ink-line paper" d="M29 150 C40 163 58 171 82 171 C108 171 130 167 147 157 C153 175 155 195 151 215 C145 248 115 271 84 271 C52 270 26 246 21 212 C18 190 22 168 29 150Z" />
	<path class="thin-line" d="M36 179 C41 174 47 172 54 172 M111 175 C121 175 129 178 136 183 M52 239 C58 254 76 253 80 242 C86 256 104 254 113 245" />
	<circle class="ink-line red" cx="50" cy="207" r="23" /><circle class="ink-line red" cx="117.5" cy="210" r="23" />
	<g class="bunny-pupils"><circle class="ink" cx="50" cy="207" r="10" /><circle class="ink" cx="117.5" cy="210" r="10" /></g>
	<ellipse class="paper" cx="59" cy="197" rx="9" ry="7" transform="rotate(35 59 197)" /><ellipse class="paper" cx="126.5" cy="200" rx="9" ry="7" transform="rotate(35 126.5 200)" />
	<path class="thin-edge red" d="M69 227 L91 228 L80 241Z" />
	<path class="ink" d="M80 252 C76 260 77 268 80 272 C84 266 85 259 80 252Z" />`;

const SUIT = `
	<path class="paper" d="M60 262 H102 V300 H60Z" />
	<path class="ink" d="M8 334 C10 312 18 298 30 295 L62 286 L80 300 L100 286 L132 295 C144 299 150 314 152 334Z" />
	<path class="paper" d="M64 284 L80 300 L98 284 L104 296 L92 334 L69 334 L57 296Z" />
	<path class="ink" d="M76 298 H85 L83 307 L89 334 H72 L78 307Z" />
	<path class="paper-line" d="M57 296 L48 306 L56 312 L52 320 L66 334 M104 296 L113 306 L105 312 L109 320 L95 334" />`;

const HANDS = `
	<path class="ink-line paper" d="M-2 238 C-4 222 6 218 11 224 C14 217 24 217 27 224 C33 219 42 224 40 238 V250 H-2Z M124 238 C122 222 132 218 137 224 C140 217 150 217 153 224 C159 219 168 224 166 238 V250 H124Z" />
	<path class="thin-line" d="M11 226 V240 M27 226 V240 M137 226 V240 M153 226 V240" />`;

/** The whole drawing twice: a thick white copy behind makes the sticker edge. */
function build(parts, box) {
	return `<svg class="bunny" viewBox="${box}" aria-hidden="true"><g class="bunny-edge">${parts}</g>${parts}</svg>`;
}

/** Looking over an edge, holding on with both hands. */
export const peekingBunny = build(EARS + HAIR + FACE + HANDS, "-14 0 222 240");
/** From the ears down to the tie. */
export const standingBunny = build(SUIT + EARS + HAIR + FACE, "-14 0 222 332");

/** Turns the eyes of a drawn bunny toward a point on the screen. */
export function lookAt(bunny, x, y) {
	const box = bunny.getBoundingClientRect();
	const [dx, dy] = [x - (box.left + box.width * 0.45), y - (box.top + box.height * 0.7)];
	const far = Math.hypot(dx, dy) || 1;
	const reach = Math.min(far / 40, 1) * 9;
	for (const pupils of bunny.querySelectorAll(".bunny-pupils")) {
		pupils.style.transform = `translate(${(dx / far) * reach}px, ${(dy / far) * reach}px)`;
	}
}
