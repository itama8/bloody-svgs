import { Bead } from "../parts/bead.js";
import { esc, scope } from "../parts/host.js";

export const about = {
	use: "A frame round part of a page or a canvas, that says what is true of it: a draft to keep or not, a live area, or something being worked on.",
	avoid: "Decoration, or grouping things that nothing is happening to.",
	liquid: "A bead in its tab. It churns while something is working there, is gold when it needs you, and grey where it stopped. A draft or a quiet live area has none.",
	options: {
		label: "What it is: Draft, Live, or what is being done.",
		words: "More, in a few words: Two manholes moved.",
		state: "draft is dashed, live is a double line, old is something out of date, and working, ask, stopped and done are what is happening.",
		actions: "[{ id, label }], such as Keep and Discard.",
		onPick: "(id) => void",
	},
	handle: { set: "(state), or { state, label, words, actions }. What you leave out stays.", fit: "() keeps the tab in sight. Call it after you moved the host, as when a canvas pans." },
	example: '// host lies where the thing is, and has a size. The frame lets presses through to what is under it.\nconst area = mountArea(host, { state: "draft", label: "Draft", words: "Two manholes moved", actions: [{ id: "keep", label: "Keep" }, { id: "discard", label: "Discard" }], onPick: decide })',
};
const STATES = ["draft", "live", "old", "working", "ask", "stopped", "done"], SAYS = { draft: "Draft", live: "Live", old: "Out of date", working: "Working", ask: "Needs you", stopped: "Stopped", done: "Done" };
const css = `.bs-area{position:absolute;inset:0;pointer-events:none}
.bs-area>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;fill:none;stroke:var(--bs-ink);stroke-width:1.6;stroke-linecap:round}
.bs-area rect{width:100%;height:100%;rx:14px;opacity:.75}
.bs-area .inner{display:none;x:4px;y:4px;width:calc(100% - 8px);height:calc(100% - 8px);rx:10px;stroke-width:1;opacity:.45}
.bs-area[data-state=draft] .outer{stroke-dasharray:3 6}
.bs-area[data-state=live] .inner{display:inline}
.bs-area[data-state=old] rect{stroke-dasharray:10 5;opacity:.45}
.bs-area[data-state=ask] .outer{stroke:var(--bs-ask);opacity:1;stroke-width:2}
.bs-area[data-state=stopped] rect,.bs-area[data-state=done] rect{opacity:.35}
.bs-area .tab{position:absolute;left:10px;bottom:calc(100% + 6px);display:flex;align-items:center;max-width:max(320px,100%);min-height:36px;padding:0 6px 0 14px;border-radius:18px;background:var(--bs-paper);border:1px solid var(--bs-rule);box-shadow:0 3px 14px #3a2e280f;font-size:14px;white-space:nowrap;pointer-events:auto}
.bs-area .tab.has-bead{padding-left:34px}
.bs-area .words{overflow:hidden;text-overflow:ellipsis;padding-right:8px}
.bs-area .words span{color:var(--bs-quiet)}
.bs-area b{font-weight:600}
.bs-area[data-state=ask] b{color:var(--bs-ask)}
.bs.bs-area button{flex:none;min-height:44px;margin:-4px 0;padding:0 10px;border-radius:14px;color:var(--bs-yours);font-weight:600}
.bs.bs-area button:hover{background:var(--bs-well)}
.bs-area button:focus-visible{outline-offset:-5px}`;

/** @typedef {"draft" | "live" | "old" | "working" | "ask" | "stopped" | "done"} AreaState */
/** @typedef {{ state?: AreaState, label?: string, words?: string, actions?: { id: string, label: string }[] }} AreaLook */
/** @param {Element} host
 * @param {AreaLook & { onPick?: (id: string) => void }} [options]
 * @returns {{ set(next: AreaState | AreaLook): void, fit(): void, destroy(): void }} */
export function mountArea(host, { state = "live", label, words = "", actions = [], onPick = () => {} } = {}) {
	const s = scope(host, "area", css), { el } = s;
	el.setAttribute("role", "group");
	el.innerHTML = '<svg aria-hidden="true"><rect class="outer"/><rect class="inner"/></svg><div class="tab"><div class="words" role="status"></div></div>';
	const tab = el.lastElementChild, says = tab.firstElementChild, bead = new Bead(s, tab, { r: 8, across: 18 });
	bead.wake = s.clock((dt) => bead.step(dt));
	let now = { state, label, words, actions }, shown = "";
	/** Moves the tab along so all of it can be reached, and inside when there is no room above. */
	const fit = () => {
		tab.style.transform = "";
		const t = tab.getBoundingClientRect(), p = (host instanceof HTMLElement ? host.offsetParent : null)?.getBoundingClientRect(), left = Math.max(0, p?.left ?? 0) + 6, right = Math.min(innerWidth, p?.right ?? innerWidth) - 6, top = Math.max(0, p?.top ?? 0) + 4;
		const x = Math.max(left - t.left, Math.min(0, right - t.right)), y = t.top < top ? Math.min(top - t.top, t.height + 14) : 0;
		if (x || y) tab.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
	};
	const set = (next) => {
		const all = { ...now, ...(typeof next === "string" ? { state: next } : next) };
		if (!STATES.includes(all.state)) throw new RangeError(`No state "${esc(all.state)}". There are ${STATES.join(", ")}`);
		now = all;
		const name = now.label ?? SAYS[now.state], html = `<b>${esc(name)}</b>${now.words ? ` <span>${esc(now.words)}</span>` : ""}`, wet = ["working", "ask", "stopped"].includes(now.state);
		el.dataset.state = now.state; el.setAttribute("aria-label", name === SAYS[now.state] ? name : `${name}, ${SAYS[now.state].toLowerCase()}`); el.setAttribute("aria-busy", String(now.state === "working"));
		if (says.innerHTML !== html) says.innerHTML = html;
		const as = JSON.stringify(now.actions);
		if (as !== shown) { shown = as; for (const b of tab.querySelectorAll("button")) b.remove(); for (const it of now.actions) { const b = document.createElement("button"); b.type = "button"; b.textContent = it.label; b.setAttribute("aria-label", `${it.label}: ${name}`); s.on(b, "click", () => onPick(it.id)); tab.append(b); } }
		tab.classList.toggle("has-bead", wet);
		bead.is(wet ? now.state : "here"); bead.to(wet ? tab.clientHeight / 2 : undefined); bead.wake(); fit();
	};
	try { set({}); } catch (error) { s.end(); throw error; }
	s.resize(el, fit);
	// On a canvas a press on the tab is not a press on the board.
	s.on(tab, "pointerdown", (e) => e.stopPropagation());
	return { set, fit, destroy: s.end };
}
