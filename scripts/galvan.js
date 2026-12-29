// A Galvan, drawn for this site: five inches tall, and the smartest one in the room.
// Green is used nowhere else on the page. That is the clue.

const limb = (path) => `<path class="limb-line" d="${path}" /><path class="limb" d="${path}" />`;

const DRAWING = `
	${limb("M50 104 C42 112 40 122 42 136 M70 104 C78 112 80 122 78 136")}
	<path class="skin" d="M27 142 C26 134 34 132 42 133 C50 133 54 138 52 143Z M68 143 C66 138 70 133 78 133 C86 132 94 134 93 142Z" />
	<path class="suit" d="M47 64 H73 C79 80 80 96 76 110 C66 115 54 115 44 110 C40 96 41 80 47 64Z" />
	<path class="suit-line" d="M60 72 V111 M47 86 C55 90 65 90 73 86" />
	${limb("M47 74 C34 78 27 88 25 100 M73 74 C86 78 93 88 95 100")}
	<g class="skin"><circle cx="18" cy="103" r="5" /><circle cx="25" cy="107" r="5" /><circle cx="32" cy="103" r="5" /><circle cx="88" cy="103" r="5" /><circle cx="95" cy="107" r="5" /><circle cx="102" cy="103" r="5" /></g>
	<path class="skin" d="M10 42 C8 26 19 15 33 15 C43 15 49 20 53 26 C57 24 63 24 67 26 C71 20 77 15 87 15 C101 15 112 26 110 42 C110 60 90 71 60 71 C30 71 10 60 10 42Z" />
	<circle class="eye" cx="33" cy="37" r="16" /><circle class="eye" cx="87" cy="37" r="16" />
	<g class="galvan-pupils"><rect x="22" y="33" width="22" height="8" rx="4" /><rect x="76" y="33" width="22" height="8" rx="4" /></g>
	<path class="thin" d="M36 58 C48 64 72 64 84 58 M56 45 V47 M64 45 V47 M57 31 C59 29 61 29 63 31" />`;

export const galvan = `<svg class="galvan" viewBox="0 6 120 142" aria-hidden="true"><g class="galvan-edge">${DRAWING}</g>${DRAWING}</svg>`;
