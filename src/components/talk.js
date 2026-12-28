import { Bead } from "../parts/bead.js";
import { esc, scope } from "../parts/host.js";

export const about = {
	use: "What was said between people and an assistant, and what the assistant is doing now. It can go in a room of a Prompt.",
	avoid: "A log of every step it takes. Say what it found, what it assumed and what it is stuck on.",
	liquid: "A bead beside the last line, while the assistant is at work. Gold when it needs you, and grey where it stopped.",
	options: {
		value: "{ entries, state?, words? }, or the entries alone. An entry is { id, who, text, yours?, about?, note?, picture? }. `yours` is what the person here said. `about` is [{ id, label }], the things it is about, each a button. [[id]] in the text becomes one too. `note` is a quiet line, and `picture` an address or { src, alt }. `state` is working, ask, stopped or done, and `words` says it: Checking the slopes.",
		label: "What the conversation is, for a screen reader.",
		empty: "What it says before anything was said.",
		onShow: "(id) => void, when a person presses a thing it is about, to bring that into sight.",
	},
	handle: { set: "(value) shows it. It follows the newest words, unless the person has scrolled back to read." },
	example: 'const talk = mountTalk(host, { value: [{ id: "1", who: "Mei", text: "Is this steep enough?", yours: true, about: [{ id: "mh3", label: "MH-3" }] }], onShow: focus });\ntalk.set({ entries, state: "working", words: "Checking MH-3 to MH-4" })',
};
const css = `.bs-talk{position:relative;max-height:var(--tall,min(44vh,380px));overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
.bs-talk ol{margin:0;padding:14px 18px 6px;list-style:none;display:grid;gap:14px}
.bs-talk li{min-width:0;overflow-wrap:anywhere}
.bs-talk b{display:block;font-size:13px;font-weight:600;color:var(--bs-quiet)}
.bs-talk .is-yours b{color:var(--bs-yours)}
.bs-talk .is-yours{padding-left:12px;border-left:2px solid var(--bs-yours)}
.bs-talk p{margin:1px 0 0;white-space:pre-wrap}
.bs-talk small{display:block;margin-top:4px;font-size:13px;color:var(--bs-quiet)}
.bs-talk img{display:block;max-width:100%;max-height:160px;margin-top:8px;border-radius:10px;border:1px solid var(--bs-rule)}
.bs-talk .about{display:flex;flex-wrap:wrap;gap:0 6px;margin-top:2px}
.bs.bs-talk li button{color:var(--bs-yours);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px;text-align:left}
.bs.bs-talk .about button{min-height:36px;padding:0 4px 0 0;font-size:14px}
.bs-talk .now{position:relative;display:flex;align-items:center;min-height:40px;padding:4px 18px 8px 46px;color:var(--bs-quiet)}
.bs-talk .now[data-state=ask]{color:var(--bs-ask);font-weight:600}
.bs-talk .now:not([data-state]),.bs-talk .now[data-state=done]{min-height:0;height:0;padding:0;overflow:clip;visibility:hidden}
.bs-talk .none{margin:0;padding:18px;color:var(--bs-quiet)}`, STATES = ["working", "ask", "stopped", "done"], SAYS = { working: "Working", ask: "Needs you", stopped: "Stopped", done: "" };

/** @typedef {{ id: string, who: string, text: string, yours?: boolean, about?: { id: string, label: string }[], note?: string, picture?: string | { src: string, alt: string } }} Entry */
/** @typedef {{ entries: Entry[], state?: "working" | "ask" | "stopped" | "done", words?: string }} Said */
/** @param {Element} host
 * @param {{ value?: Entry[] | Said, label?: string, empty?: string, onShow?: (id: string) => void }} [options]
 * @returns {{ set(value: Entry[] | Said): void, destroy(): void }} */
export function mountTalk(host, { value = [], label = "Conversation", empty = "Nothing said yet.", onShow = () => {} } = {}) {
	const s = scope(host, "talk", css), { el } = s;
	el.tabIndex = 0; el.setAttribute("role", "group"); el.setAttribute("aria-label", label);
	el.innerHTML = `<p class="none">${esc(empty)}</p><ol role="log" aria-label="${esc(label)}"></ol><div class="now" role="status"><span></span></div>`;
	const [none, list, now] = el.children, words = now.firstElementChild, bead = new Bead(s, now, { r: 9, across: 27 }), rows = new Map();
	bead.wake = s.clock((dt) => bead.step(dt));
	let follows = true;
	const link = (id, text) => { const b = document.createElement("button"); b.type = "button"; b.textContent = text; b.dataset.show = id; return b; };
	const row = (it) => {
		const li = document.createElement("li"), who = document.createElement("b"), p = document.createElement("p"), about = it.about ?? [], used = new Set();
		li.classList.toggle("is-yours", Boolean(it.yours)); who.textContent = it.who;
		for (const [i, bit] of it.text.split(/\[\[([^\]]+)\]\]/).entries()) { if (i % 2) { used.add(bit); p.append(link(bit, about.find((a) => a.id === bit)?.label ?? "Show")); } else if (bit) p.append(bit); }
		li.append(who, p);
		const rest = about.filter((a) => !used.has(a.id));
		if (rest.length) { const box = document.createElement("div"); box.className = "about"; box.append(...rest.map((a) => link(a.id, a.label))); li.append(box); }
		if (it.picture) { const img = document.createElement("img"), { src, alt } = typeof it.picture === "string" ? { src: it.picture, alt: "" } : it.picture; img.alt = alt; img.src = src; s.on(img, "load", down); li.append(img); }
		if (it.note) { const note = document.createElement("small"); note.textContent = it.note; li.append(note); }
		return li;
	};
	function down() { if (follows) el.scrollTop = el.scrollHeight; }
	const set = (next) => {
		const { entries, state, words: says } = Array.isArray(next) ? { entries: next } : next;
		if (state !== undefined && !STATES.includes(state)) throw new RangeError(`No state "${esc(state)}". There are ${STATES.join(", ")}`);
		const had = new Map(rows);
		let after = null;
		rows.clear();
		for (const it of entries) {
			// Only what changed is made again, so a screen reader hears each thing once.
			const as = JSON.stringify(it), old = had.get(it.id), li = old?.as === as ? old.li : row(it);
			if (old && li !== old.li) old.li.replaceWith(li);
			else if (!old) after ? after.after(li) : list.prepend(li);
			if (after ? after.nextElementSibling !== li : list.firstElementChild !== li) after ? after.after(li) : list.prepend(li);
			rows.set(it.id, { li, as }); had.delete(it.id); after = li;
		}
		for (const { li } of had.values()) li.remove();
		none.hidden = entries.length > 0; list.hidden = !entries.length;
		const line = state && state !== "done" ? (says ?? SAYS[state]) : "";
		state ? (now.dataset.state = state) : delete now.dataset.state;
		if (words.textContent !== line) words.textContent = line;
		el.setAttribute("aria-busy", String(state === "working"));
		bead.is(state === "working" || state === "ask" || state === "stopped" ? state : "here"); bead.to(line ? now.clientHeight / 2 - 2 : undefined); bead.wake();
		down();
	};
	s.on(el, "scroll", () => { follows = el.scrollHeight - el.scrollTop - el.clientHeight < 24; });
	s.on(el, "click", (e) => { const b = e.target.closest("[data-show]"); if (b) onShow(b.dataset.show); });
	s.resize(el, () => { if (bead.x !== undefined) bead.put(now.clientHeight / 2 - 2); bead.wake(); down(); });
	set(value);
	return { set, destroy: s.end };
}
