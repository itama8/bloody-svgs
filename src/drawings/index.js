import { dress, esc, style } from "../parts/host.js";
import { art } from "./art.js";
import { css } from "./motion.js";

export { art } from "./art.js";
export { moves } from "./motion.js";

/** Adds drawings of your own: `{ name: { shows, use, plays, art } }`. Give it only artwork you trust. docs/drawing.md has the rules. */
export function addDrawings(more) { Object.assign(art, more); }
/** A drawing as SVG text, still. With a `label` it is a picture. Without one it is decoration. The page gets the CSS it needs.
 * @param {string} name
 * @param {{ size?: number, label?: string }} [options] */
export function drawing(name, { size = 108, label } = {}) {
	if (!(name in art)) throw new RangeError(`No drawing "${esc(name)}". There are ${Object.keys(art).join(", ")}. Add one with addDrawings().`);
	if (globalThis.document) style(document.documentElement, "drawings", css);
	return `<svg class="bs-art" width="${Number(size)}" height="${Number(size)}" viewBox="-7 -7 62 62" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}>${art[name].art.replaceAll(' style="', ' data-css="')}</svg>`;
}
const NS = "http://www.w3.org/2000/svg", num = (el, name) => Number(el.getAttribute(name) ?? 0);
/** Gets a drawing ready to be written: every line becomes a path of length 1, so one dash can hide or show it. */
export function readyPen(svg, every = 40) {
	dress(svg);
	for (const el of svg.querySelectorAll("circle.pen,rect.pen")) {
		const path = document.createElementNS(NS, "path");
		for (const { name, value } of el.attributes) if (!["cx", "cy", "r", "x", "y", "width", "height", "rx", "style"].includes(name)) path.setAttribute(name, value);
		dress(path);
		if (el.tagName === "circle") { const x = num(el, "cx"), y = num(el, "cy"), r = num(el, "r"); path.setAttribute("d", `M${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}`); }
		else {
			const x = num(el, "x"), y = num(el, "y"), w = num(el, "width"), h = num(el, "height"), r = Math.min(num(el, "rx"), w / 2, h / 2), a = `A${r} ${r} 0 0 1 `;
			path.setAttribute("d", `M${x + r} ${y}H${x + w - r}${a}${x + w} ${y + r}V${y + h - r}${a}${x + w - r} ${y + h}H${x + r}${a}${x} ${y + h - r}V${y + r}${a}${x + r} ${y}Z`);
		}
		el.replaceWith(path);
	}
	for (const el of svg.querySelectorAll(".pen,.later")) el.setAttribute("pathLength", "1");
	svg.querySelectorAll(".pen,.pop").forEach((el, i) => el.style.setProperty("--d", `${i * every}ms`));
}
