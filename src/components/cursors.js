import { calm, f } from "../parts/feel.js";
import { scope } from "../parts/host.js";
import { Spring } from "../parts/motion.js";

export const about = {
	use: "Where the others are pointing, on something people share. The assistant can have one too, on what it is reading or about to change.",
	avoid: "The person's own cursor. More than about a dozen at once.",
	liquid: "None. The others are ink, and each has their name. Only what is yours is in your colour.",
	options: {
		value: "[{ id, name, x, y, does? }], in pixels of the host. On a canvas that pans or zooms, give where they are on the screen now. `does` is what they are doing: reading MH-4.",
	},
	handle: { set: "(value) shows these. The ones that were there glide to their new place.", put: "(value) shows them there at once, for when the view moved and not the people." },
	example: 'const others = mountCursors(board, { value: [{ id: "tab1", name: "Mei", x: 120, y: 80 }, { id: "sushi", name: "Sushi", x: 300, y: 160, does: "reading MH-4" }] });\nothers.set(people)',
};
const css = `.bs-cursors{position:absolute;inset:0;overflow:clip;pointer-events:none}
.bs-cursors>div{position:absolute;left:0;top:0;width:max-content;will-change:transform}
.bs-cursors svg{display:block;width:20px;height:20px;fill:var(--bs-ink);stroke:var(--bs-paper);stroke-width:1.5;stroke-linejoin:round}
.bs-cursors span{position:absolute;left:14px;top:16px;width:max-content;max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:2px 9px;border-radius:4px 11px 11px;background:var(--bs-ink);color:var(--bs-paper);font-size:12px;font-weight:600}
.bs-cursors small{font-size:12px;font-weight:400}`;

/** @typedef {{ id: string, name: string, x: number, y: number, does?: string }} Other */
/** @param {Element} host
 * @param {{ value?: Other[] }} [options]
 * @returns {{ set(value: Other[]): void, put(value: Other[]): void, destroy(): void }} */
export function mountCursors(host, { value = [] } = {}) {
	const s = scope(host, "cursors", css), { el } = s, all = new Map();
	// They come and go too often to be read out. Say who is here in words of your own.
	el.setAttribute("aria-hidden", "true");
	const wake = s.clock((dt) => { let busy = false; for (const it of all.values()) { busy = [it.x.step(dt), it.y.step(dt)].some(Boolean) || busy; it.el.style.transform = `translate(${f(it.x.x)}px,${f(it.y.x)}px)`; } return busy; });
	const show = (value, jump) => {
		const ids = new Set(value.map((it) => it.id));
		for (const [id, it] of all) if (!ids.has(id)) { it.el.remove(); all.delete(id); }
		for (const { id, name, x, y, does = "" } of value) {
			let it = all.get(id);
			if (!it) {
				const box = document.createElement("div");
				box.innerHTML = '<svg viewBox="0 0 20 20"><path d="M2 2l5.500 15 2.700-6.300L16.500 8Z"/></svg><span><b></b> <small></small></span>';
				el.append(box); all.set(id, (it = { el: box, x: new Spring(x, 0.16, 0), y: new Spring(y, 0.16, 0) }));
			}
			const [b, small] = it.el.querySelectorAll("b,small");
			if (b.textContent !== name) b.textContent = name;
			if (small.textContent !== does) small.textContent = does;
			if (jump || calm.matches) { it.x.set(x); it.y.set(y); } else { it.x.to = x; it.y.to = y; }
			it.el.style.transform = `translate(${f(it.x.x)}px,${f(it.y.x)}px)`;
		}
		wake();
	};
	show(value, true);
	return { set: (value) => show(value, false), put: (value) => show(value, true), destroy: s.end };
}
