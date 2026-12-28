import { Bead } from "../parts/bead.js";
import { esc, scope } from "../parts/host.js";

export const about = {
	use: "Everything going on, wherever it is on the page: what needs you first, then what is working, stopped, put off and done. An inbox, for a canvas that hides what is off screen.",
	avoid: "The steps of one piece of work, which are Steps.",
	liquid: "A gold bead at the first thing that needs you, and a churning one at the first that is working. The others say so in words and ink.",
	options: {
		value: "[{ id, label, note?, state }]. The state is ask, working, stopped, later or done. The note says it in a few words: Which pipe size?",
		label: "What the list is of, for a screen reader.",
		empty: "What it says when there is nothing.",
		onGo: "(id) => void, when a person presses one, to go to it.",
		onLater: "(id) => void, to put one off. With it, what needs you has a button for that.",
		onDone: "(id) => void, to settle one. With it, what needs you or has stopped has a button for that.",
	},
	handle: { set: "(value) shows these. They keep your order within each state, and a focused one keeps focus.", asks: "how many need you now." },
	example: 'const tasks = mountTasks(host, { value: [{ id: "a", label: "Outfall line", note: "Which pipe size?", state: "ask" }, { id: "b", label: "Survey", note: "Row 120 of 310", state: "working" }], onGo: show, onDone: settle })',
};
const ORDER = ["ask", "working", "stopped", "later", "done"], SAYS = { ask: "Needs you", working: "Working", stopped: "Stopped", later: "Later", done: "Done" };
const css = `.bs-tasks{position:relative;padding:10px 0}
.bs-tasks h3{margin:0;padding:2px 18px 6px;font-size:14px;font-weight:600;color:var(--bs-quiet)}
.bs-tasks.has-ask h3{color:var(--bs-ask)}
.bs-tasks ul{margin:0;padding:0;list-style:none}
.bs-tasks li{position:relative;display:flex;align-items:center;padding-right:10px}
.bs.bs-tasks .go{display:grid;flex:1;min-width:0;min-height:52px;align-content:center;padding:6px 8px 6px 46px;border-radius:14px;text-align:left}
.bs.bs-tasks .go:hover{background:var(--bs-well)}
.bs-tasks .go span,.bs-tasks .go small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bs-tasks small{font-size:13px;color:var(--bs-quiet)}
.bs-tasks [data-state=ask] small{color:var(--bs-ask);font-weight:600}
.bs-tasks [data-state=later] .go,.bs-tasks [data-state=done] .go{color:var(--bs-quiet)}
.bs.bs-tasks .do{flex:none;min-height:44px;padding:0 10px;border-radius:14px;font-size:13px;color:var(--bs-quiet)}
.bs.bs-tasks .do:hover{background:var(--bs-well);color:var(--bs-ink)}
.bs-tasks button:focus-visible{outline-offset:-3px}
.bs-tasks li>svg{position:absolute;left:12px;top:50%;width:20px;height:20px;margin-top:-10px;fill:none;stroke:var(--bs-quiet);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.bs-tasks li>svg.ask{stroke:var(--bs-ask)}
.bs-tasks li>svg.done{stroke:var(--bs-yours)}
.bs-tasks li.has-bead>svg{visibility:hidden}
.bs-tasks .bs-dots{z-index:1}`;
const MARKS = { ask: '<circle cx="10" cy="10" r="7"/><path d="M10 6.500v4M10 13.500v.1"/>', working: '<circle cx="10" cy="10" r="3"/>', stopped: '<path d="M7.500 6v8M12.500 6v8"/>', later: '<circle cx="10" cy="10" r="7"/><path d="M10 6v4l2.500 2"/>', done: '<path d="M4.500 10.500l3.500 3.500 7-8"/>' };

/** @typedef {{ id: string, label: string, note?: string, state: "ask" | "working" | "stopped" | "later" | "done" }} Task */
/** @param {Element} host
 * @param {{ value?: Task[], label?: string, empty?: string, onGo?: (id: string) => void, onLater?: (id: string) => void, onDone?: (id: string) => void }} [options]
 * @returns {{ set(value: Task[]): void, readonly asks: number, destroy(): void }} */
export function mountTasks(host, { value = [], label = "Tasks", empty = "Nothing going on.", onGo = () => {}, onLater, onDone } = {}) {
	const s = scope(host, "tasks", css), { el } = s;
	el.setAttribute("role", "group"); el.setAttribute("aria-label", label);
	el.innerHTML = '<h3 role="status"></h3><ul></ul>';
	const [head, list] = el.children, rows = new Map(), ask = new Bead(s, el, { across: 22 }), work = new Bead(s, el, { across: 22 }), beads = { ask, working: work };
	const wake = s.clock((dt) => [ask.step(dt), work.step(dt)].some(Boolean));
	ask.is("ask"); work.is("working"); ask.wake = work.wake = wake;
	let items = [];
	const middle = (li) => li.offsetTop + li.offsetHeight / 2, place = (how) => { for (const [state, bead] of Object.entries(beads)) { const first = items.find((it) => it.state === state); bead[how](first && middle(rows.get(first.id).li)); } wake(); };
	const make = (it) => {
		const li = document.createElement("li");
		li.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"></svg><button type="button" class="go"><span></span><small></small></button>';
		s.on(li, "click", (e) => { const b = e.target.closest("button"); if (b) ({ later: onLater, done: onDone }[b.dataset.do] ?? onGo)(it.id); });
		return { li, as: "" };
	};
	const fill = ({ li }, it) => {
		const [mark, go] = li.children, [name, note] = go.children;
		li.dataset.state = it.state; mark.setAttribute("class", it.state); mark.innerHTML = MARKS[it.state];
		name.textContent = it.label; note.textContent = it.note ? (it.state === "done" || it.state === "later" ? `${SAYS[it.state]} · ${it.note}` : it.note) : SAYS[it.state];
		go.setAttribute("aria-label", `${it.label}. ${SAYS[it.state]}${it.note ? `. ${it.note}` : ""}`);
		for (const [what, says, run, when] of [["later", "Later", onLater, ["ask"]], ["done", "Done", onDone, ["ask", "stopped"]]]) {
			const had = li.querySelector(`[data-do=${what}]`), want = run && when.includes(it.state);
			if (had && !want) had.remove();
			if (!had && want) { const b = document.createElement("button"); b.type = "button"; b.className = "do"; b.dataset.do = what; b.textContent = says; li.append(b); }
			li.querySelector(`[data-do=${what}]`)?.setAttribute("aria-label", `${says}: ${it.label}`);
		}
	};
	const set = (next) => {
		for (const it of next) if (!ORDER.includes(it.state)) throw new RangeError(`No state "${esc(it.state)}". There are ${ORDER.join(", ")}`);
		items = ORDER.flatMap((state) => next.filter((it) => it.state === state));
		const focused = document.activeElement, ids = new Set(items.map((it) => it.id)), firsts = new Set(Object.keys(beads).map((state) => items.find((it) => it.state === state)?.id));
		for (const [id, { li }] of rows) if (!ids.has(id)) { li.remove(); rows.delete(id); }
		items.forEach((it, i) => {
			const as = JSON.stringify(it), row = rows.get(it.id) ?? make(it);
			rows.set(it.id, row);
			if (row.as !== as) { fill(row, it); row.as = as; }
			row.li.classList.toggle("has-bead", firsts.has(it.id));
			if (list.children[i] !== row.li) list.insertBefore(row.li, list.children[i] ?? null);
		});
		// Moving a row in the page takes its focus away.
		if (focused !== document.activeElement && focused instanceof HTMLElement && el.contains(focused)) focused.focus({ preventScroll: true });
		const n = items.filter((it) => it.state === "ask").length, says = !items.length ? empty : n ? `${n} ${n === 1 ? "thing needs" : "things need"} you` : "Nothing needs you";
		if (head.textContent !== says) head.textContent = says;
		el.classList.toggle("has-ask", n > 0);
		place("to");
	};
	let wide = 0;
	s.resize(el, () => { if (el.clientWidth === wide) return; wide = el.clientWidth; place("put"); });
	set(value);
	return { set, get asks() { return items.filter((it) => it.state === "ask").length; }, destroy: s.end };
}
