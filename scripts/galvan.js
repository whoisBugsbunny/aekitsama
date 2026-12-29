// A Galvan and his ship, drawn for this site. Green is used nowhere else on the page: that is the clue.
// To use a picture of your own, set galvanImage in config.js.

const DEFS = `<defs>
	<linearGradient id="g-skin" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#d9dde3" /><stop offset="0.55" stop-color="#b3b8c2" /><stop offset="1" stop-color="#868c99" /></linearGradient>
	<radialGradient id="g-eye" cx="0.42" cy="0.32" r="0.8"><stop offset="0" stop-color="#b4ff9a" /><stop offset="0.45" stop-color="#3fe04f" /><stop offset="1" stop-color="#0b7f2a" /></radialGradient>
	<linearGradient id="g-hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f3f7" /><stop offset="0.45" stop-color="#aab0bd" /><stop offset="1" stop-color="#4d5261" /></linearGradient>
	<linearGradient id="g-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.75" /><stop offset="0.35" stop-color="#9dffb0" stop-opacity="0.16" /><stop offset="1" stop-color="#2fd34a" stop-opacity="0.38" /></linearGradient>
</defs>`;

// Wide frog head that narrows to the chin, heavy eyelids, and a face that knows better than you
const HEAD = `
	<path class="g-line" fill="#6d7380" d="M103 138 H137 L141 178 H99Z" />
	<path class="g-line" fill="url(#g-skin)" d="M120 40 C129 40 136 43 141 47 C147 27 164 15 184 17 C213 20 229 47 219 77 C213 97 196 110 178 119 C166 139 144 154 120 154 C96 154 74 139 62 119 C44 110 27 97 21 77 C11 47 27 20 56 17 C76 15 93 27 99 47 C104 43 111 40 120 40Z" />
	<path fill="#5f6572" opacity="0.45" d="M62 119 C74 139 96 154 120 154 C144 154 166 139 178 119 C196 110 213 97 219 77 C222 67 222 58 220 50 C216 78 196 98 172 106 C158 126 140 136 120 137 C100 136 82 126 70 108 C52 104 36 96 26 86 C34 101 48 112 62 119Z" />
	<g transform="rotate(9 60 64)"><ellipse class="g-line" cx="60" cy="64" rx="34" ry="29" fill="url(#g-eye)" /><rect class="g-pupil" x="38" y="58" width="44" height="13" rx="6.5" /><ellipse cx="46" cy="50" rx="8" ry="5" fill="#fff" /></g>
	<g transform="rotate(-9 180 64)"><ellipse class="g-line" cx="180" cy="64" rx="34" ry="29" fill="url(#g-eye)" /><rect class="g-pupil" x="158" y="58" width="44" height="13" rx="6.5" /><ellipse cx="166" cy="50" rx="8" ry="5" fill="#fff" /></g>
	<path class="g-line g-lid" fill="#a2a8b3" d="M23 58 C27 32 47 24 64 29 C82 33 94 46 96 63 C80 48 50 44 23 58Z" />
	<path class="g-line g-lid" fill="#a2a8b3" d="M217 58 C213 32 193 24 176 29 C158 33 146 46 144 63 C160 48 190 44 217 58Z" />
	<path class="g-thin" d="M110 56 C116 51 124 51 130 56 M106 66 C115 59 125 59 134 66 M112 94 L109 103 M128 94 L131 103 M78 118 C100 131 142 133 166 112 M166 112 C171 110 174 106 175 101 M106 141 C114 145 126 145 134 141 M36 92 C42 97 48 100 54 101 M204 92 C198 97 192 100 186 101" />`;

const LIGHTS = [70, 128, 190, 250, 312, 370].map((x, index) => `<circle class="g-light" style="--n: ${index}" cx="${x}" cy="${[192, 203, 208, 208, 203, 192][index]}" r="8" />`).join("");

/** Only the head, for looking around a corner. */
export const galvanHead = `<svg class="galvan" viewBox="6 8 228 150" aria-hidden="true">${DEFS}${HEAD}</svg>`;

/** The ship with him in it. */
export const galvanShip = `<svg class="galvan" viewBox="0 0 440 250" aria-hidden="true">${DEFS}
	<g transform="translate(113 8) scale(0.89)">${HEAD}</g>
	<path class="g-line" fill="url(#g-glass)" d="M104 172 C92 60 150 4 220 4 C290 4 348 60 336 172Z" />
	<path fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.85" d="M128 104 C134 66 154 40 178 28" />
	<path class="g-line" fill="url(#g-hull)" d="M8 184 C28 158 96 150 220 150 C344 150 412 158 432 184 C424 214 336 232 220 232 C104 232 16 214 8 184Z" />
	<path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.7" d="M46 174 C90 162 150 159 220 159" />
	<path class="g-line" fill="#15151b" d="M150 229 C158 243 282 243 290 229 C270 232 170 232 150 229Z" />
	${LIGHTS}</svg>`;
