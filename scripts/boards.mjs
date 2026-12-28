// Draws each phone's keyboard, page by page, from src/keyboard/layouts.json. The style and shared icons come from boards/plain.svg.
import { readFileSync } from "node:fs";

const from = (path) => readFileSync(new URL(`../src/keyboard/${path}`, import.meta.url), "utf8");
const WIDTH = 400;
/** Icons our own board does not have, on the same grid of 20. */
const ICONS = {
	grid: '<rect x="3" y="3" width="5" height="5" rx="1"/><rect x="12" y="3" width="5" height="5" rx="1"/><rect x="3" y="12" width="5" height="5" rx="1"/><rect x="12" y="12" width="5" height="5" rx="1"/>',
	gear: '<circle cx="10" cy="10" r="2.5"/><circle cx="10" cy="10" r="5.5"/><path d="M10 2v2.5m0 11V18M2 10h2.5m11 0H18M4.3 4.3l1.8 1.8m7.8 7.8 1.8 1.8m0-11.4-1.8 1.8m-7.8 7.8-1.8 1.8"/>',
	undo: '<path d="M6.5 4 3 7.5 6.5 11M3 7.5h9a4 4 0 0 1 0 8H7"/>',
	clipboard: '<rect x="4" y="4" width="12" height="13.5" rx="2"/><path d="M7.5 2.5h5v3h-5ZM7.5 9.5h5m-5 3.5h5"/>',
	sparkle: '<path d="M8.5 5Q9 10.5 14.5 11 9 11.5 8.5 17 8 11.5 2.5 11 8 10.5 8.5 5ZM15.5 2v4m-2-2h4"/>',
	translate: '<path d="M2.5 5h8M6.5 3v2m2.5 0q-1 4-6 6.500M4.500 7.500q1.500 2.500 4 3.500M9.500 17l3.750-8.500L17 17m-6.250-2.750h5"/>',
	more: '<path d="M4 10h.1m5.900 0h.1m5.900 0h.1"/>',
	expand: '<path d="m6 8 4-4 4 4m-8 4 4 4 4-4"/>',
	chevron: '<path d="m4 7.500 6 6 6-6"/>',
	globe: '<circle cx="10" cy="10" r="7.5"/><ellipse cx="10" cy="10" rx="3.500" ry="7.500"/><path d="M2.500 10h15"/>',
	search: '<circle cx="8.5" cy="8.5" r="5"/><path d="m12.500 12.500 4.500 4.500"/>',
	left: '<path d="m12.500 4-6 6 6 6"/>',
	back: '<path d="M16.500 10h-13m5-5-5 5 5 5"/>',
	forward: '<path d="M3.500 10h13m-5-5 5 5-5 5"/>',
	plus: '<path d="M10 3.500v13M3.500 10h13"/>',
	keyboard: '<rect x="2" y="4.500" width="16" height="11" rx="2"/><path d="M5.500 8h.1m2.900 0h.1m2.900 0h.1m2.900 0h.1M7 12h6"/>',
	clock: '<circle cx="10" cy="10" r="7.500"/><path d="M10 5.500V10l3 2"/>',
	person: '<circle cx="10" cy="6" r="3"/><path d="M4 17q0-6 6-6t6 6"/>',
	animal: '<circle cx="5" cy="5" r="2.200"/><circle cx="15" cy="5" r="2.200"/><circle cx="10" cy="11" r="6.500"/><path d="M7.800 9.500h.1m4.200 0h.1M8.500 13q1.500 1.300 3 0"/>',
	food: '<path d="M5 7h10l-1.200 10H6.200ZM3.500 7h13M10 7l1.500-5"/>',
	ball: '<circle cx="10" cy="10" r="7.500"/><path d="M10 2.500v15M2.500 10h15"/>',
	travel: '<path d="M3 14.500v-4L5 5.500h10l2 5v4ZM3 10.500h14M5.500 14.500V17m9-2.500V17"/>',
	house: '<path d="m3 9.500 7-6.500 7 6.500M5 8v9h10V8"/>',
	object: '<path d="M7.500 14q0-2-1.500-3.500a5 5 0 1 1 8 0Q12.500 12 12.500 14Zm.500 3h4"/>',
	trophy: '<path d="M6 3h8v5a4 4 0 0 1-8 0ZM6 4.500H3q0 4 3.500 4.500M14 4.500h3q0 4-3.500 4.500M10 12v4m-3.500 1h7"/>',
	marks: '<rect x="3" y="3" width="14" height="14" rx="2"/><path d="M7.500 6.500v4m0 3v.1M11 8q0-1.500 1.500-1.500T14 8q0 1-1.500 2v.700m0 2.800v.1"/>',
	heart: '<path d="M10 16.500Q3 11.500 3 7.500a3.500 3.500 0 0 1 7-1 3.500 3.500 0 0 1 7 1q0 4-7 9Z"/>',
	flag: '<path d="M5 17.500V3.500q3-1.500 5.500 0t5.500 0v7q-3 1.500-5.500 0T5 10.500"/>',
	sticker: '<path d="M17 11.500V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h6.500ZM11.500 17v-3.500a2 2 0 0 1 2-2H17"/>',
};
const SHARED = ["mic", "smile", "shift", "backspace", "return"];
/** What a key is called by the mark on it: its name in Unicode. */
const MARKS = { "!": "ExclamationMark", "\"": "QuotationMark", "#": "NumberSign", "$": "DollarSign", "%": "PercentSign", "&": "Ampersand", "'": "Apostrophe", "(": "LeftParenthesis", ")": "RightParenthesis", "*": "Asterisk", "+": "PlusSign", ",": "Comma", "-": "HyphenMinus", "/": "Solidus", ":": "Colon", ";": "Semicolon", "<": "LessThanSign", "=": "EqualsSign", ">": "GreaterThanSign", "?": "QuestionMark", "@": "CommercialAt", "[": "LeftSquareBracket", "\\": "ReverseSolidus", "]": "RightSquareBracket", "^": "CircumflexAccent", "_": "LowLine", "`": "GraveAccent", "{": "LeftCurlyBracket", "|": "VerticalLine", "}": "RightCurlyBracket", "~": "Tilde", "¡": "InvertedExclamationMark", "¢": "CentSign", "£": "PoundSign", "¥": "YenSign", "¦": "BrokenBar", "§": "SectionSign", "©": "CopyrightSign", "¬": "NotSign", "®": "RegisteredSign", "°": "DegreeSign", "¶": "PilcrowSign", "¿": "InvertedQuestionMark", "×": "MultiplicationSign", "÷": "DivisionSign", "Δ": "GreekCapitalLetterDelta", "π": "GreekSmallLetterPi", "•": "Bullet", "€": "EuroSign", "™": "TradeMarkSign", "√": "SquareRoot", "✓": "CheckMark", "±": "PlusMinusSign", "≈": "AlmostEqualTo", "≠": "NotEqualTo", "≤": "LessThanOrEqualTo", "≥": "GreaterThanOrEqualTo", "∞": "Infinity", "²": "SuperscriptTwo", "³": "SuperscriptThree", "Ø": "LatinCapitalLetterOWithStroke", "µ": "MicroSign", "Ω": "GreekCapitalLetterOmega", "θ": "GreekSmallLetterTheta", "Σ": "GreekCapitalLetterSigma", "′": "Prime", "½": "VulgarFractionOneHalf", "∠": "Angle", "→": "RightwardsArrow", "↑": "UpwardsArrow", "ρ": "GreekSmallLetterRho", ".": "Period" };

const n = (value) => String(Number(value.toFixed(2)));
const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function mark(char) {
	if (/[0-9]/.test(char)) return `Digit${char}`;
	if (!MARKS[char]) throw new Error(`boards.mjs: no name for ${char}. Add its Unicode name to MARKS.`);
	return MARKS[char];
}
/** The style of our own board, kept to these drawings, so that one put in a page can't restyle it. */
function style(source) {
	const [, css] = /<style>\n([\s\S]*?)\n {2}<\/style>/.exec(source);
	return `${css.replace(/^(\s*)([^@{}\n;]+?) \{/gm, (_, space, names) => `${space}${names.split(",").map((it) => (it.trim() === "svg" ? "svg[data-keyboard]" : `[data-keyboard] ${it.trim()}`)).join(", ")} {`)}
    [data-keyboard] .hint { text-anchor: middle; }
    [data-keyboard] .flat .key-outline { stroke-opacity: 0; }
    [data-keyboard] .selected .key-outline { fill: currentColor; fill-opacity: .14; stroke-opacity: .38; }
    [data-keyboard] .start { text-anchor: start; }
    [data-keyboard] .heading { fill: currentColor; font-size: 11px; opacity: .7; }
    [data-keyboard] .pair { font-size: 11px; }
    [data-keyboard] .emoji text { font-family: "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif; text-anchor: middle; }`;
}

function draw(board, source) {
	const scale = WIDTH / board.width, height = board.height * scale, corner = board.corner * scale, centred = board.hints === "center", { id: name, page } = board, id = page ? `${name}-${page}` : name;
	const used = new Set(), body = [], seen = {};
	// Two keys can type the same mark. The later one gets a number.
	const unique = (key) => { seen[key] = (seen[key] ?? 0) + 1; return seen[key] === 1 ? key : `${key}${seen[key]}`; };
	const icon = (glyph, cx, cy, size) => { used.add(glyph); return `<use class="icon" href="#${id}-${glyph}" x="${n(cx - size / 2)}" y="${n(cy - size / 2)}" width="${n(size)}" height="${n(size)}"/>`; };
	function cap(called, x, y, w, h, { text, glyph, hint, hintIcon, utility = true, flat, round, selected, size = 20, inset = h / 2 }) {
		const key = unique(called), cx = x + w / 2, middle = y + h * (centred && (hint || hintIcon) ? 0.64 : 0.5);
		const classes = Object.entries({ utility, return: key === "Enter", flat, selected }).filter(([, on]) => on).map(([it]) => it).join(" ");
		const lines = [`<g data-key="${key}"${classes ? ` class="${classes}"` : ""}>`, `  <rect class="key-outline" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(round ? Math.min(w, h) / 2 : corner)}"/>`];
		if (glyph) lines.push(`  ${icon(glyph, text ? x + inset : cx, middle, size)}`);
		if (glyph && text) lines.push(`  <text class="key-legend start" x="${n(x + inset + size * 0.8)}" y="${n(middle + 4.5)}">${escape(text)}</text>`);
		else if (text?.includes("\n")) text.split("\n").forEach((line, i) => lines.push(`  <text class="key-legend pair" x="${n(cx)}" y="${n(middle + [-2, 9][i])}">${escape(line)}</text>`));
		else if (text) lines.push(`  <text class="key-legend" x="${n(cx)}" y="${n(middle + (utility ? 4.5 : 7))}">${escape(text)}</text>`);
		if (hint && centred) lines.push(`  <text class="alternate hint" x="${n(cx)}" y="${n(y + h * 0.28)}">${escape(hint)}</text>`);
		else if (hint) lines.push(`  <text class="alternate" x="${n(x + w - 4)}" y="${n(y + 10)}">${escape(hint)}</text>`);
		if (hintIcon) lines.push(`  ${icon(hintIcon, cx, y + h * 0.22, 11)}`);
		body.push(...[...lines, "</g>"].map((line) => `    ${line}`));
	}
	const { strip } = board;
	if (strip) {
		const at = strip.y * scale;
		body.push('  <g class="suggestions" aria-hidden="true">');
		for (const [x, glyph] of strip.icons ?? []) {
			if ("ring" in strip && glyph !== "more") body.push(`    <circle class="divider" cx="${n(x * scale)}" cy="${n(at)}" r="${n(strip.ring * scale)}"/>`);
			body.push(`    ${icon(glyph, x * scale, at, 18)}`);
		}
		for (const [x, word] of strip.words ?? []) body.push(`    <text x="${n(x * scale)}" y="${n(at + 4.5)}">${escape(word)}</text>`);
		for (const [x, word] of strip.small ?? []) body.push(`    <text x="${n(x * scale)}" y="${n(strip.smallY * scale + 4)}">${escape(word)}</text>`);
		if (strip.dividers) body.push(`    <path class="divider" d="${strip.dividers.map((x) => `M${n(x * scale)} ${n(at - 10)}v20`).join("")}"/>`);
		body.push("  </g>");
	}
	for (const [x, y, text] of board.headings ?? []) body.push(`  <text class="heading" x="${n(x * scale)}" y="${n(y * scale)}">${escape(text)}</text>`);
	for (const row of board.rows) {
		const y = row.y * scale, h = row.h * scale;
		// Rows marked strip share the space above the keys with suggested words.
		body.push(`  <g aria-label="${escape(row.label)}"${row.strip ? ' data-strip=""' : ""}>`);
		for (const item of row.keys) {
			const x = item.x * scale, w = item.w * scale, step = (i) => x + i * item.pitch * scale, run = item.letters ?? item.digits;
			if (item.emoji) {
				const size = item.size * scale;
				item.emoji.split(" ").forEach((char, i) => {
					const key = unique(`Emoji${[...char].filter((c) => c !== "\ufe0f").map((c) => c.codePointAt(0).toString(16).toUpperCase()).join("_")}`);
					body.push(`    <g data-key="${key}" class="emoji flat">`, `      <rect class="key-outline" x="${n(step(i))}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(corner)}"/>`, `      <text x="${n(step(i) + w / 2)}" y="${n(y + h / 2 + size * 0.35)}" font-size="${n(size)}">${char}</text>`, "    </g>");
				});
			} else if (item.marks) [...item.marks].forEach((char, i) => cap(mark(char), step(i), y, w, h, { utility: false, text: char }));
			else if (run) {
				const hints = [...(item.hints ?? "")];
				if (hints.length && hints.length !== run.length) throw new Error(`${id}: ${hints.length} hints for ${run.length} keys in ${row.label}`);
				[...run].forEach((char, i) => cap(item.digits ? `Digit${char}` : `Key${char.toUpperCase()}`, step(i), y, w, h, { utility: false, text: board.caps ? char.toUpperCase() : char, hint: hints[i] }));
			} else cap(item.key, x, y, w, h, { ...item, glyph: item.icon, size: item.size ? item.size * scale : 20, ...(item.inset && { inset: item.inset * scale }) });
		}
		body.push("  </g>");
	}
	const symbols = [...used].sort().map((glyph) => `    <symbol id="${id}-${glyph}" viewBox="0 0 20 20">${(SHARED.includes(glyph) ? new RegExp(`<symbol id="${glyph}" viewBox="0 0 20 20">\\s*([\\s\\S]*?)\\s*</symbol>`).exec(source)[1] : ICONS[glyph]).replace(/>\s+</g, "><")}</symbol>`);
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${n(height)}" role="img" aria-labelledby="${id}-title ${id}-description" data-keyboard="${name}" data-page="${page ?? "letters"}">
  <!-- Made by npm run build from src/keyboard/layouts.json. Edit that, not this. -->
  <title id="${id}-title">${escape(board.name)}: ${escape(board.title ?? "Letters")}</title>
  <desc id="${id}-description">${escape(board.summary)} ${escape(board.version)}.</desc>
  <style>
${style(source)}
  </style>
  <defs>
${symbols.join("\n")}
  </defs>
  <rect class="board-outline" x="1" y="1" width="${WIDTH - 2}" height="${n(height - 2)}" rx="12"/>
${body.join("\n")}
</svg>
`;
}

export const keyboards = () => JSON.parse(from("layouts.json")).keyboards;
/** Every drawn page, by the file it is in. A keyboard's own fields are its letters, and each of its pages overrides them. */
export function boards() {
	const source = from("boards/plain.svg");
	return Object.fromEntries(keyboards().flatMap((it) => [it, ...[...(it.pages ?? []), ...(it.added ?? [])].map((page) => ({ ...it, ...page }))]).map((it) => [`src/keyboard/boards/${it.id}${it.page ? `-${it.page}` : ""}.svg`, draw(it, source)]));
}
