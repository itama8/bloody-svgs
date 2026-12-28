import { art, drawing, readyPen } from "../drawings/index.js";
import { css as motion } from "../drawings/motion.js";
import { esc, scope, style } from "../parts/host.js";

export const about = {
	use: "A drawing a person can press: the way into a feature, a template, a kind of thing.",
	avoid: "Small controls. Under 54 pixels use an icon.",
	liquid: "None. A tile is ink. It says what a thing is, and nothing is happening to it yet.",
	options: {
		drawing: "The name of a drawing.",
		label: "What it opens. Shown under it unless `quiet`.",
		size: "108, if left out.",
		coming: "true for something not ready yet. Its frame is dashed.",
		quiet: "true to leave the words to the screen reader.",
		onPress: "() => void",
	},
	handle: { play: "() plays it once." },
	example: 'mountTile(host, { drawing: "scan", label: "Inventory", onPress: open })',
};
const css = `.bs-tile{display:inline-grid;width:max-content}
.bs-tile button{display:grid;justify-items:center;gap:8px;border-radius:10px}
.bs-tile .frame{fill:var(--bs-paper);stroke:var(--bs-ink);stroke-width:1;vector-effect:non-scaling-stroke;opacity:1;stroke-opacity:.24;transition:stroke-opacity 120ms}
.bs-tile.is-coming .frame{stroke-dasharray:3 5;stroke-opacity:.45}
.bs-tile button:hover .frame,.bs-tile button:focus-visible .frame{stroke-opacity:.6}`;

/** @param {Element} host
 * @param {{ drawing: string, label: string, size?: number, coming?: boolean, quiet?: boolean, onPress?: () => void }} options
 * @returns {{ play(): void, destroy(): void }} */
export function mountTile(host, { drawing: name, label, size = 108, coming = false, quiet = false, onPress = () => {} }) {
	if (!(name in art)) drawing(name);
	const s = scope(host, "tile", css), { el } = s;
	style(host, "drawings", motion);
	el.classList.toggle("is-coming", coming);
	el.innerHTML = `<button type="button" aria-label="${esc(label)}${coming ? ", coming" : ""}">${drawing(name, { size })}${quiet ? "" : `<span>${esc(label)}</span>`}</button>`;
	const button = el.firstElementChild, svg = button.firstElementChild;
	svg.classList.add("bs-pen"); svg.insertAdjacentHTML("afterbegin", '<rect class="frame" x="-6" y="-6" width="60" height="60" rx="5"/>'); readyPen(svg);
	let turn = 0;
	const play = () => { const mine = ++turn; svg.classList.remove("is-play"); svg.getBoundingClientRect(); svg.classList.add("is-play"); s.after(3000, () => mine === turn && svg.classList.remove("is-play")); };
	// It is written in when it is first seen.
	s.seen(svg, (now) => { if (now) svg.classList.add("is-on"); });
	s.on(button, "pointerenter", (e) => { if (e.pointerType === "mouse") play(); });
	s.on(button, "click", () => { play(); onPress(); });
	return { play, destroy: s.end };
}
