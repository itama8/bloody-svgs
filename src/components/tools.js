import { icon } from "../icons.js";
import { Bead } from "../parts/bead.js";
import { esc, scope } from "../parts/host.js";

export const about = {
	use: "What can be done here, in a row that is always in reach: add a note, draw, undo. It changes with what is selected.",
	avoid: "Places to go, which are a Nav. More than about eight, which are a Menu.",
	liquid: "Lies under the tool in your hand, for as long as you hold it. A row of plain actions has none.",
	options: {
		value: "[{ id, label, icon?, on?, off? }]. `on` is true for the tool in hand, and false for one that can be. Without it, it is an action. `off` is true when it can't be used now. With an icon, a narrow row shows only that.",
		label: "What the row is for, for a screen reader.",
		onPick: "(id) => void. A tool is not taken in hand until you say so with set, so your app decides.",
	},
	handle: { set: "(items) shows these. The ones that were there stay, and keep focus." },
	example: 'const tools = mountTools(host, { label: "Board", value: [{ id: "note", label: "Note", icon: "note" }, { id: "mark", label: "Mark", icon: "draw", on: false }, { id: "undo", label: "Undo", icon: "undo", off: true }], onPick: run })',
};
const css = `.bs-tools{max-width:100%;width:max-content;overflow:auto hidden;scrollbar-width:none;background:var(--bs-paper);border:1px solid var(--bs-rule);border-radius:22px;box-shadow:0 5px 22px #3a2e280f;container-type:normal}
.bs-tools .row{position:relative;display:flex;width:max-content;min-width:100%;padding:4px;overflow:clip}
.bs.bs-tools button{position:relative;display:flex;align-items:center;justify-content:center;gap:7px;min-width:44px;height:44px;padding:0 12px;border-radius:17px;font-size:14px;white-space:nowrap;touch-action:manipulation}
.bs.bs-tools button:focus-visible{outline-offset:-4px}
.bs.bs-tools button:hover:not([aria-disabled=true],[aria-pressed=true]){background:var(--bs-well)}
.bs.bs-tools button[aria-disabled=true]{color:var(--bs-quiet);opacity:.6;cursor:default}
.bs.bs-tools button[aria-pressed=true]{background:none;color:var(--bs-on);text-shadow:0 0 2px var(--bs-yours-edge),0 0 3px var(--bs-yours-edge),0 0 5px var(--bs-yours-edge)}
.bs-tools button[aria-pressed=true] .bs-icon{filter:drop-shadow(0 0 1px var(--bs-yours-edge)) drop-shadow(0 0 1.5px var(--bs-yours-edge))}
.bs-tools.is-narrow .bs-icon+span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;

/** @typedef {{ id: string, label: string, icon?: string, on?: boolean, off?: boolean }} Tool */
/** @param {Element} host
 * @param {{ value: Tool[], label?: string, onPick?: (id: string) => void }} options
 * @returns {{ set(items: Tool[]): void, destroy(): void }} */
export function mountTools(host, { value, label = "Tools", onPick = () => {} }) {
	const s = scope(host, "tools", css), { el } = s;
	el.setAttribute("role", "toolbar"); el.setAttribute("aria-label", label);
	el.innerHTML = '<div class="row"></div>';
	const row = el.firstElementChild, bead = new Bead(s, row, { r: 19, across: 26, level: true }), buttons = new Map();
	let items = [], space = -1;
	bead.wake = s.clock((dt) => bead.step(dt));
	const lie = (how) => {
		const b = buttons.get(items.find((it) => it.on)?.id), at = b && b.offsetLeft + b.offsetWidth / 2, half = b && b.offsetWidth / 2 - 2;
		bead.dots.words = b ? [[at, 26, half - 12, 6]] : [];
		bead[how](at, half); bead.wake();
	};
	/** Whole words if they fit, and icons alone if not. */
	const fit = () => { el.classList.remove("is-narrow"); el.classList.toggle("is-narrow", el.scrollWidth > el.clientWidth + 1); };
	const set = (next) => {
		const ids = new Set(next.map((it) => it.id));
		if (ids.size !== next.length) throw new RangeError("Tools needs a different id for each");
		if (next.filter((it) => it.on).length > 1) throw new RangeError("Tools has one tool in hand at a time");
		for (const [id, b] of buttons) if (!ids.has(id)) { b.remove(); buttons.delete(id); }
		let after = bead.dots.canvas;
		for (const it of next) {
			let b = buttons.get(it.id);
			if (!b) { b = document.createElement("button"); b.type = "button"; b.dataset.id = it.id; s.on(b, "click", () => { if (b.getAttribute("aria-disabled") !== "true") onPick(it.id); }); buttons.set(it.id, b); }
			const inner = `${it.icon ? icon(it.icon) : ""}<span>${esc(it.label)}</span>`;
			if (b.dataset.inner !== inner) { b.innerHTML = inner; b.dataset.inner = inner; b.title = it.icon ? it.label : ""; }
			it.on === undefined ? b.removeAttribute("aria-pressed") : b.setAttribute("aria-pressed", String(it.on)); b.setAttribute("aria-disabled", String(Boolean(it.off)));
			if (after.nextElementSibling !== b) after.after(b);
			after = b;
		}
		items = next; fit(); lie("to");
	};
	set(value);
	s.resize(host, () => { if (host.clientWidth === space) return; space = host.clientWidth; fit(); lie("put"); });
	s.on(el, "keydown", (e) => {
		const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key], all = [...buttons.values()].sort((a, b) => a.offsetLeft - b.offsetLeft), i = all.indexOf(/** @type {HTMLButtonElement} */ (document.activeElement));
		if (way && i >= 0) { e.preventDefault(); all[(i + way + all.length) % all.length].focus(); }
	});
	return { set, destroy: s.end };
}
