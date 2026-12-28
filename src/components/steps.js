import { clamp, f } from "../parts/feel.js";
import { esc, scope } from "../parts/host.js";
import { Dots, Volume } from "../parts/liquid.js";
import { Spring } from "../parts/motion.js";
import { Drop, lobes } from "../parts/shapes.js";

export const about = {
	use: "Showing the work itself: the things being gone through, which one it is on, and which one needs you.",
	avoid: "More than about nine. Show those around the current one.",
	liquid: "A bead beside the one being worked on. It drops to the next.",
	options: { steps: "[{ id, label }]", label: "What the list is of, for a screen reader." },
	handle: { set: '(id, state, note?). The state is "wait", "now", "stopped", "done" or "ask", and the note is a few words such as 310 rows.' },
	example: 'const steps = mountSteps(host, { label: "Files", steps: [{ id: "survey", label: "Survey" }, { id: "notes", label: "Meeting notes" }] });\nsteps.set("survey", "now", "Reading");\nsteps.set("notes", "ask", "Which date?")',
};
const ROW = 40, css = `.bs-steps{position:relative}
.bs-steps ol{margin:0;padding:0;list-style:none}
.bs-steps li{display:flex;justify-content:space-between;align-items:center;gap:12px;height:${ROW}px;padding:0 12px 0 40px}
.bs-steps small{font-size:13px;color:var(--bs-quiet)}
.bs-steps li[data-state=wait]{color:var(--bs-quiet)}
.bs-steps li[data-state=ask] small{color:var(--bs-ask);font-weight:600}
.bs-steps svg{position:absolute;left:0;top:0;width:40px;height:100%;pointer-events:none;overflow:visible}
.bs-steps .bs-dots{inset:0 auto auto 0;width:40px;height:100%}`, STATES = ["wait", "now", "stopped", "done", "ask"];

/** @param {Element} host
 * @param {{ steps: { id: string, label: string }[], label?: string }} options
 * @returns {{ set(id: string, state: "wait" | "now" | "stopped" | "done" | "ask", note?: string): void, destroy(): void }} */
export function mountSteps(host, { steps, label = "Steps" }) {
	const s = scope(host, "steps", css), { el } = s;
	el.innerHTML = `<ol aria-label="${esc(label)}">${steps.map((it) => `<li data-state="wait"><span>${esc(it.label)}</span><small></small></li>`).join("")}</ol><svg aria-hidden="true">${steps.map((_, i) => `<path d="M14.5 ${i * ROW + 20.5}l4 4 7.5-8" fill="none" stroke="var(--bs-yours)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1.05"/><circle cx="20" cy="${i * ROW + 20}" r="0" fill="var(--bs-ask-mid)"/>`).join("")}</svg>`;
	const rows = [...el.querySelectorAll("li")], ticks = [...el.querySelectorAll("path")], rounds = [...el.querySelectorAll("circle")], done = steps.map(() => new Spring(0, 0.35, 0.8)), ask = steps.map(() => new Spring(0, 0.35, 0.8));
	const drop = new Drop(), size = new Spring(0, 0.3, 0.7), dots = new Dots(s, el, el.lastElementChild), bead = new Volume((u, v, w) => [20 + v - w / 2, drop.a.x + u]);
	const wake = s.clock((dt) => {
		const travels = [drop, size].map((it) => it.step(dt)).some(Boolean), moving = [...done, ...ask].map((it) => it.step(dt)).some(Boolean) || travels, long = Math.max(0, drop.b.x - drop.a.x), r = 9 * size.x * Math.min(1, 18 / Math.max(18, long)) ** 0.3;
		// It stops beside its own row, so if it was on the way it gets there first.
		if (dots.tone === "still" && !travels) dots.frozen = true;
		ticks.forEach((t, i) => t.setAttribute("stroke-dashoffset", f(1.05 - 1.05 * clamp(done[i].x, 0, 1))));
		rounds.forEach((c, i) => c.setAttribute("r", f(Math.max(0, ask[i].x * 7))));
		return dots.step(dt, bead.set(long, 24, (k) => (r < 1 ? 0 : 2 * lobes((k / 23) * long - r, long - 2 * r, r, r, r * 0.5)), 15 * clamp(size.x, 0, 1))) || moving;
	});
	return {
		set(id, state, note = "") {
			const i = steps.findIndex((it) => it.id === id);
			if (i < 0) throw new RangeError(`Steps has no step "${id}"`);
			if (!STATES.includes(state)) throw new RangeError(`No state "${state}". There are ${STATES.join(", ")}`);
			rows[i].dataset.state = state; rows[i].lastElementChild.textContent = note;
			state === "now" ? rows[i].setAttribute("aria-current", "step") : rows[i].removeAttribute("aria-current");
			done[i].to = state === "done" ? 1 : 0; ask[i].to = state === "ask" ? 1 : 0;
			const now = rows.findIndex((row) => row.dataset.state === "now" || row.dataset.state === "stopped");
			if (now >= 0) { const y = now * ROW + 11; if (size.x < 0.1) drop.put(y, y + 18); else drop.go(y, y + 18); }
			size.to = now < 0 ? 0 : 1;
			const stopped = rows[now]?.dataset.state === "stopped";
			dots.flow = now >= 0 && !stopped ? 0.2 : 0; dots.frozen = false; dots.tone = stopped ? "still" : "yours";
			wake();
		},
		destroy: s.end,
	};
}
