// The design rules a machine can check. Each answers with what is wrong and what to do about it. docs/language.md says why.
import { moves } from "../src/drawings/motion.js";
import { tokens, themes } from "../src/tokens.js";

const INKS = ["ink", "yours", "ink-fill", "yours-fill", "yours-tint", "faint", "solid"], WAYS = ["pen", "pop", "later"];
/** Checks one drawing: `{ shows, use, plays, art }`. */
export function drawing(name, { shows, use, plays, art }) {
	const bad = [], say = (what) => bad.push(`drawing ${name}: ${what}`), shapes = [...art.matchAll(/<(\w+)\b([^>]*)>/g)].filter(([, tag]) => tag !== "g");
	for (const [key, text] of Object.entries({ shows, use, plays })) if (!text) say(`has no \`${key}\`. Say it in a few words.`);
	if (/(fill|stroke|color)\s*[=:]\s*["']?(#|rgb|hsl|[a-z]+["';])/i.test(art)) say("names a colour. Say what a shape is with a class: ink or yours.");
	if (/stroke-width/.test(art)) say("sets a line width. The class decides it.");
	if (/<(text|image|filter|linearGradient|radialGradient|mask|style|script|foreignObject|use)\b/.test(art)) say("uses more than shapes. Draw with path, circle, rect, ellipse and g.");
	if (/\bon\w+\s*=|javascript:/i.test(art)) say("has script in it.");
	if (/\bid=/.test(art)) say("has an id, which would clash when it is shown twice.");
	if (shapes.length > 26) say(`has ${shapes.length} shapes. Over 26 it is mud at 54 pixels.`);
	const classes = [...art.matchAll(/class="([^"]*)"/g)].flatMap(([, c]) => c.split(/\s+/));
	for (const c of new Set(classes)) if (![...INKS, ...WAYS].includes(c) && !(c.startsWith("m-") && c.slice(2) in moves)) say(`has a class "${c}" nobody knows. There are ${[...INKS, ...WAYS].join(", ")}, and m- with ${Object.keys(moves).join(", ")}.`);
	if (!classes.some((c) => c.startsWith("yours"))) say("has nothing of the person's in it. What did they write, choose or own?");
	if (!classes.some((c) => c.startsWith("ink"))) say("has no ink. What does the app or the object do?");
	if (!classes.some((c) => c.startsWith("m-"))) say("never moves. Give it one small story.");
	for (const [, tag, rest] of shapes) if (!/class="[^"]*(ink|yours)/.test(rest)) say(`has a ${tag} with no ink.`);
	// How each shape first appears is said on it, or on a group around it. A move that starts hidden also does.
	const around = [], comes = (rest) => /class="[^"]*\b(pen|pop|later)\b/.test(rest) || Object.keys(moves).some((m) => moves[m].hidden && new RegExp(`class="[^"]*\\bm-${m}\\b`).test(rest));
	for (const [, end, tag, rest] of art.matchAll(/<(\/?)(\w+)\b([^>]*)>/g)) {
		if (tag === "g") end ? around.pop() : around.push(comes(rest));
		else if (!end && !comes(rest) && !around.includes(true)) say(`has a ${tag} that is there before it is drawn. Give it, or a group around it, pen, pop or later.`);
	}
	for (const [, , rest] of shapes) for (const [, key, v] of rest.matchAll(/\b(cx|cy|x|y)="(-?[\d.]+)"/g)) if (v < -3 || v > 51) say(`goes outside its field: ${key}="${v}". Keep to 0 to 48.`);
	return bad;
}
/** Checks an icon's shapes. */
export function icon(name, art) {
	const bad = [];
	if (/class=|style=|fill=|stroke/.test(art)) bad.push(`icon ${name}: styles itself. Give only the shapes.`);
	if ((art.match(/<\w+/g) ?? []).length > 4) bad.push(`icon ${name}: has more than four shapes, too many for 20 pixels.`);
	return bad;
}
/** Checks the source of a control. */
export function control(file, code, about) {
	const bad = [], say = (what) => bad.push(`${file}: ${what}`);
	if (/#[0-9a-f]{3,8}\b(?![\w-])/i.test(code.replace(/#3a2e28[0-9a-f]{2}|#0004/g, "").replace(/&#/g, ""))) say("holds a colour. Use a token: var(--bs-…).");
	if (/requestAnimationFrame|setInterval/.test(code)) say("runs a clock of its own. Use scope.clock, so it rests with the rest.");
	if (/linear|cubic-bezier/.test(code) && !/touchprints/.test(file)) say("brings its own easing. Use a Spring.");
	for (const key of ["use", "avoid", "liquid", "options", "handle", "example"]) if (!about?.[key]) say(`\`about\` has no \`${key}\`.`);
	if (!/destroy/.test(code)) say("answers with no destroy.");
	if (/innerHTML = `[^`]*\$\{(label|it\.label|cancel|value)\}/.test(code)) say("puts a label in markup without esc().");
	return bad;
}
const parts = (hex) => [1, 3, 5].map((i) => { const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const bright = (hex) => { const [r, g, b] = parts(hex); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [bright(a), bright(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** Checks that words and lines can be read, in every theme and both schemes. */
export function colours() {
	const bad = [];
	for (const [theme, set] of [["the usual colours", {}], ...Object.entries(themes)]) for (const dark of [false, true]) {
		const get = (name) => { const v = set[name] ?? tokens[name].value, two = /^light-dark\((.+), (.+)\)$/.exec(v); return two ? two[dark ? 2 : 1] : v; };
		for (const [a, b, least] of [["ink", "paper", 7], ["quiet", "paper", 4.5], ["yours", "paper", 3], ["ask", "paper", 4.5], ["on", "yours-deep", 4.5], ["on", "yours-mid", 4.5], ["on", "yours-edge", 4.5], ["on-ask", "ask-deep", 4.5], ["on", "still-edge", 4.5]]) {
			const c = contrast(get(a), get(b));
			if (c < least) bad.push(`${theme}, ${dark ? "dark" : "light"}: ${a} on ${b} is ${c.toFixed(1)}, and needs ${least}`);
		}
	}
	return bad;
}
