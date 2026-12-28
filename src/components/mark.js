import { calm, clamp, feel, f } from "../parts/feel.js";
import { hand } from "../parts/hand.js";
import { scope } from "../parts/host.js";
import { Dots, layers } from "../parts/liquid.js";
import { Spring } from "../parts/motion.js";

const STATES = ["working", "ask", "stopped", "done"], NAMES = ["Working", "Needs you", "Stopped", "Done"], SIZE = 180, MANY = 270;
export const about = {
	use: "The state of something with no measure and no list to show. One large mark, on its own.",
	avoid: "When the work itself can be shown. Use Steps or a WorkButton. Never two at once on a page.",
	liquid: "A body with no weight. Working tumbles and sheds drops, needs you stands up in gold and knocks, stopped is frozen grey, done is round and calm.",
	options: { state: `One of ${STATES.join(", ")}.`, label: "What it is the state of, for a screen reader." },
	handle: { set: "(state) changes it. The same dots take the new shape." },
	example: 'const mark = mountMark(host, { label: "Survey import", state: "working" });\nmark.set("done")',
};
const css = `.bs-mark{position:relative;width:${SIZE}px;height:${SIZE}px;isolation:isolate;cursor:grab}
.bs-mark svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}`;

/** @param {Element} host
 * @param {{ state?: "working" | "ask" | "stopped" | "done", label?: string }} [options]
 * @returns {{ set(state: "working" | "ask" | "stopped" | "done"): void, destroy(): void }} */
export function mountMark(host, { state = "working", label = "" } = {}) {
	const s = scope(host, "mark", css), { el } = s, HALF = SIZE / 2;
	el.classList.add("bs-hold"); el.setAttribute("role", "img");
	el.innerHTML = `<svg viewBox="-90 -90 180 180" aria-hidden="true"><path d="M-10 .5l7 7.5L11-8" fill="none" stroke="var(--bs-on)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1"/><path d="M0-11V2.500M0 11v.1" fill="none" stroke="var(--bs-on-ask)" stroke-width="5.5" stroke-linecap="round"/></svg>`;
	const dots = new Dots(s, el), [check, bang] = el.querySelectorAll("path"), tick = new Spring(0, 0.45, 0), ask = new Spring(0, 0.35, 0.6);
	// Six drops with no weight. Each is held by its own spring, so they lag, overshoot and run together.
	const drops = [70, 52, 44, 36, 24, 20].map((k) => ({ k, x: 0, y: 0, r: 20, vx: 0, vy: 0, vr: 0 }));
	const round = (a, far, r) => [Math.cos(a) * far, Math.sin(a) * far, r];
	const tumble = (t) => [[5 * Math.sin(0.9 * t), 5 * Math.cos(1.1 * t), 24 + 2 * Math.sin(1.3 * t)], round(0.9 * t, 18 + 6 * Math.sin(1.7 * t), 17), round(2.1 - 0.7 * t, 21 + 8 * Math.sin(1.3 * t + 1), 15), round(4 + 1.15 * t, 25 + 11 * Math.sin(0.9 * t + 2), 11), round(1 + 0.8 * t, 40 + 17 * Math.sin(0.75 * t), 8), round(3 - t, 34 + 20 * Math.sin(0.6 * t + 2), 6)];
	const poses = [tumble, () => [[0, 5, 26], [0, -11, 20], [-10, 13, 17], [10, 13, 17], [0, -20, 12], [0, 0, 14]], tumble, () => drops.map(() => [0, 0, 27])];
	/** How far a point is outside the drops, run together where they come near. */
	const skin = (x, y) => { let d = 1e3; for (const b of drops) { const dx = x - b.x, dy = y - b.y, one = Math.sqrt(dx * dx + dy * dy) - b.r, h = Math.max(17 - Math.abs(d - one), 0) / 17; d = Math.min(d, one) - h * h * 4.25; } return d; };
	// The same dots in every state. The drops carry them along, and the skin holds them in.
	const body = {
		count: MANY, extra: [], t: 0,
		place: (i) => { const r = Math.sqrt((i + 0.5) / MANY) * 42; return [HALF + Math.cos(i * 2.39996) * r, HALF + Math.sin(i * 2.39996) * r]; },
		force(i, it) {
			const x = it.x[i] - HALF, y = it.y[i] - HALF;
			let sum = 0.02, ux = 0, uy = 0;
			for (const b of drops) { const w = Math.exp(-((x - b.x) ** 2 + (y - b.y) ** 2) / (b.r * b.r)) / b.r; sum += w; ux += w * b.vx; uy += w * b.vy; }
			let fx = 9 * (ux / sum - it.vx[i]), fy = 9 * (uy / sum - it.vy[i]);
			const d = skin(x, y) + 2.5;
			if (d > 0) { const gx = skin(x + 0.5, y) - skin(x - 0.5, y), gy = skin(x, y + 0.5) - skin(x, y - 0.5), k = 700 * Math.min(d, 22); fx -= k * gx + 12 * it.vx[i]; fy -= k * gy + 12 * it.vy[i]; }
			return [fx, fy];
		},
		// Lit from the upper left, in the same three layers.
		light: (x, y) => layers(0.55 - ((x - HALF - drops[0].x) * 0.5 + (y - HALF - drops[0].y) * 0.8) / 90, x + y * 0.6, body.t),
		/** Spreads the same dots over whatever room there is now. */
		measure() { let n = 0; for (let y = -85; y < 90; y += 6) for (let x = -85; x < 90; x += 6) if (skin(x, y) < 0) n++; dots.gap = clamp(Math.sqrt((n * 36) / MANY / 0.866) * 1.09, 3.8, 6.2); },
	};
	let at = 0, t = 3, pace = 1, wait = 0, knock = 0, seen = true, hx = 0, hy = 0, near = false;
	const wake = s.clock((dt) => {
		const go = dt * feel.speed;
		pace += ((at === 2 ? 0 : 1) - pace) * (1 - Math.exp(-go / 0.12));
		if (at === 2 && pace < 0.02) pace = 0;
		if (!calm.matches) t += go * pace * (0.7 + 0.9 * feel.chaos);
		if (at === 1 && !calm.matches && (wait -= go) < 0) {
			for (const [i, d] of drops.entries()) { d.vy -= (knock ? 150 : 210) + (i === 1 || i === 4 ? 90 : 0); d.vx += (i % 2 ? 1 : -1) * 26; }
			dots.stir(0.12); knock = 1 - knock; wait = knock ? 0.34 : 2.1;
		}
		let moving = false;
		const to = poses[at](t);
		drops.forEach((d, i) => {
			const [x, y, r] = to[i];
			if (calm.matches) { [d.x, d.y, d.r] = [x, y, r]; d.vx = d.vy = d.vr = 0; }
			for (let left = calm.matches ? 0 : go; left > 0; left -= 1 / 240) {
				const h = Math.min(left, 1 / 240), k = d.k * 1.5, c = 2 * (at === 3 ? 0.62 : 0.34) * Math.sqrt(k);
				// The hand pushes it away, and it has nothing to push back against.
				const dx = d.x - hx, dy = d.y - hy, far = Math.hypot(dx, dy) + 0.01, push = near ? 2600 * Math.exp(-((far / 26) ** 2)) : 0;
				d.vx += (k * (x - d.x) - c * d.vx + (push * dx) / far) * h; d.vy += (k * (y - d.y) - c * d.vy + (push * dy) / far) * h; d.vr += (k * (r - d.r) - c * d.vr) * h;
				d.x += d.vx * h; d.y += d.vy * h; d.r += d.vr * h;
			}
			if (Math.abs(x - d.x) + Math.abs(y - d.y) + Math.abs(r - d.r) + (Math.abs(d.vx) + Math.abs(d.vy) + Math.abs(d.vr)) * 0.1 > 0.12) moving = true;
		});
		body.measure();
		const mid = (k) => drops.slice(0, 4).reduce((sum, d) => sum + d[k], 0) / 4;
		dots.words = at === 3 ? [[HALF + drops[0].x, HALF + drops[0].y, 9, 7]] : at === 1 ? [[HALF + mid("x"), HALF - 3 + mid("y"), 2, 11]] : [];
		const settling = dots.step(dt, body);
		dots.frozen = at === 2 && !moving && pace === 0;
		tick.to = at === 3 ? 1 : 0; ask.to = at === 1 ? 1 : 0;
		const busy = [tick, ask].map((it) => it.step(dt)).some(Boolean) || settling || moving || near;
		check.setAttribute("stroke-dashoffset", f(1 - clamp(tick.x, 0, 1))); check.setAttribute("opacity", tick.x > 0.03 ? 1 : 0);
		check.setAttribute("transform", `translate(${f(drops[0].x)},${f(drops[0].y)})`);
		bang.setAttribute("transform", `translate(${f(mid("x"))},${f(mid("y") - 3)}) scale(${f(clamp(ask.x, 0, 1.3))})`);
		return seen && (busy || (at < 2 && !calm.matches));
	});
	const place = (x, y) => { const b = el.getBoundingClientRect(); hx = x - b.left - HALF; hy = y - b.top - HALF; };
	s.on(el, "pointermove", (e) => { place(e.clientX, e.clientY); near = true; dots.stir(0.25); wake(); });
	s.on(el, "pointerleave", () => { near = false; wake(); });
	hand(el, {
		down(h) {
			place(h.x, h.y); near = true; dots.press(hx + HALF, hy + HALF, 0.8);
			for (const d of drops) { const dx = d.x - hx, dy = d.y - hy, far = Math.hypot(dx, dy) + 4, kick = 520 * Math.exp(-far / 45); d.vx += (dx / far) * kick; d.vy += (dy / far) * kick; }
			wake();
		},
		up(_, __, e) { if (e.pointerType !== "mouse") near = false; wake(); },
	}, s.signal);
	s.seen(el, (now) => { seen = now; if (now) wake(); });
	const set = (next) => {
		const i = STATES.indexOf(next);
		if (i < 0) throw new RangeError(`No state "${next}". There are ${STATES.join(", ")}`);
		at = i; wait = 0.25; knock = 0; dots.tone = ["yours", "ask", "still", "yours"][i]; dots.flow = i === 0 ? 0.25 : 0; dots.frozen = false;
		el.setAttribute("aria-label", label ? `${label}: ${NAMES[i].toLowerCase()}` : NAMES[i]); wake();
	};
	set(state);
	return { set, destroy: s.end };
}
