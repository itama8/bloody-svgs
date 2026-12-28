import { clamp, feel, f } from "../parts/feel.js";
import { dial } from "../parts/dial.js";
import { hand } from "../parts/hand.js";
import { dress, esc, scope } from "../parts/host.js";
import { Dots, layers, ROOM } from "../parts/liquid.js";
import { Spring } from "../parts/motion.js";
import { dropPath } from "../parts/shapes.js";

export const about = {
	use: "A setting with a few named steps, or one you like to turn and flick.",
	avoid: "Anything set often on a phone, where a Slider is easier to hit.",
	liquid: "The ring itself. Its dots stream after your turn.",
	options: {
		label: "What is being set.",
		value: "Where it starts, from 0 to max.",
		max: "100, if left out. At 20 or fewer it pulls into notches.",
		words: "(value) => string, shown in the middle. Keep it to about seven letters.",
		onChange: "(value) => void, while it turns.",
	},
	handle: { set: "(value) turns there without calling onChange." },
	example: 'mountKnob(host, { label: "Give", max: 4, value: 1, words: (v) => ["Rigid", "Tight", "Firm", "Soft", "Loose"][v], onChange: setGive })',
};
const css = `.bs-knob{position:relative;width:176px;max-width:100%;text-align:center;border-radius:50%;cursor:grab}
.bs-knob:active{cursor:grabbing}
.bs-knob .bs-dots{inset:auto;left:16.3%;top:15%;width:67.4%;height:auto;aspect-ratio:1;border-radius:50%}
.bs-knob svg{position:relative;display:block;width:100%;overflow:visible}
.bs-knob text{fill:var(--bs-ink);text-anchor:middle;font-variant-numeric:tabular-nums}`;
const SWEEP = 280, NS = "http://www.w3.org/2000/svg";

/** @param {Element} host
 * @param {{ label: string, value?: number, max?: number, words?: (value: number) => string, onChange?: (value: number) => void }} options
 * @returns {{ set(value: number): void, destroy(): void }} */
export function mountKnob(host, { label, value = 0, max = 100, words = String, onChange = () => {} }) {
	const s = scope(host, "knob", css), { el } = s, many = max > 20 ? 40 : max, notched = max <= 20;
	el.classList.add("bs-hold");
	el.innerHTML = `<svg viewBox="-92 -92 184 200" aria-hidden="true"><g stroke-linecap="round"></g><circle r="42" fill="var(--bs-paper)"/><path fill="var(--bs-on)"/><text y="7" font-size="${notched ? 17 : 24}" font-weight="600"></text><text y="102" font-size="14.5" data-css="fill:var(--bs-quiet)">${esc(label)}</text></svg>`;
	dress(el);
	const svg = el.firstElementChild, dots = new Dots(s, el), dot = el.querySelector("path"), text = el.querySelector("text"), scale = el.querySelector("g"), ticks = Array.from({ length: many + 1 }, () => scale.appendChild(document.createElementNS(NS, "line")));
	const deg = (v) => (v / max) * SWEEP, a = new Spring(deg(value), 0.36, 0.5), tail = new Spring(deg(value), 0.4, 0.6), press = new Spring(0, 0.22, 0.8);
	// The ring is a volume bent round. Turning the knob turns every dot's place, and the dots stream after.
	const ring = { count: 0, extra: [], t: 0, place(i) {
		const share = (0.5 + i * 0.7548776662) % 1, R = dots.canvas.clientWidth / 2, r0 = R * 0.7, r1 = R - 2.5, at = share * 2 * Math.PI + (a.x * Math.PI) / 180, r = Math.sqrt(r0 * r0 + ((0.5 + i * 0.569840291) % 1) * (r1 * r1 - r0 * r0));
		return [R + Math.cos(at) * r, R + Math.sin(at) * r, layers(0.5 + 0.42 * Math.sin(share * 12.566 + (r - r0) * 0.12), 0, this.t)];
	} };
	let start = 0, spun = 0, was = 0, wasAt = 0, speed = 0, raw = 0, held = false;
	const at = (d, r) => { const t = ((d - 90 - SWEEP / 2) * Math.PI) / 180; return [Math.cos(t) * r, Math.sin(t) * r]; };
	const wake = s.clock((dt) => {
		tail.to = a.x; tail.time = 0.12 + 0.2 * feel.runny;
		const moving = held ? ((a.v = 0), false) : a.step(dt);
		ring.count = (Math.PI * (dots.canvas.clientWidth / 2) ** 2 * 0.5) / ROOM;
		dots.stir(clamp(Math.abs(held ? speed : a.v) / 520, 0, 1));
		const busy = [dots.step(dt, ring), moving, tail.step(dt), press.step(dt)].some(Boolean);
		if (held) speed *= Math.exp(-dt / 0.12);
		ticks.forEach((l, i) => {
			const d = (i / many) * SWEEP, near = Math.exp(-(((d - a.x) / (notched ? 22 : 13)) ** 2)), on = d <= a.x + 0.5, [x1, y1] = at(d, 74), [x2, y2] = at(d, 79 + near * 9);
			for (const [k, v] of Object.entries({ x1: f(x1), y1: f(y1), x2: f(x2), y2: f(y2), "stroke-width": f(1.6 + near * 1.6), opacity: on ? 1 : f(0.35 + near * 0.5), stroke: on ? "var(--bs-yours)" : "var(--bs-quiet)" })) l.setAttribute(k, v);
		});
		// The mark is a drop too: it smears along the rim when spun.
		const lag = clamp(tail.x - a.x, -26, 26), [x, y] = at(a.x, 52), [tx, ty] = at(a.x + lag, 52), long = Math.hypot(tx - x, ty - y), c = long ? (tx - x) / long : 1, q = long ? (ty - y) / long : 0, r = 6.5 + press.x, r2 = r * clamp(1 - long / 60, 0.35, 1);
		dot.setAttribute("d", dropPath(-r, long + r2, r, r2, (r + r2) / 2, (u, v) => [x + u * c - v * q, y + u * q + v * c]));
		return busy || held;
	});
	const put = (v, tell) => { const news = v !== value; value = v; text.textContent = words(v); say(v, words(v)); if (news && tell) onChange(v); };
	const set = (v, tell = true) => { put(Math.round(clamp(v, 0, max)), tell); a.to = deg(value); wake(); };
	const say = dial(s, el, { label, max }, () => value, set);
	const soft = (d) => { const o = d - clamp(d, 0, SWEEP); return d - o + Math.sign(o) * 22 * (1 - Math.exp(-Math.abs(o) / 40)); };
	const angleOf = (h) => { const b = svg.getBoundingClientRect(), k = b.width / 184; return (Math.atan2(h.y - b.top - 92 * k, h.x - b.left - 92 * k) * 180) / Math.PI; };
	hand(el, {
		down(h) { held = true; start = raw = a.x; spun = speed = 0; was = angleOf(h); wasAt = h.t; a.set(a.x); press.to = 1; dots.stir(0.22); wake(); },
		move(h) {
			const now = angleOf(h), by = ((now - was + 540) % 360) - 180, dt = Math.max(1, h.t - wasAt), step = SWEEP / max;
			spun += by; was = now; speed += ((by / dt) * 1000 - speed) * (1 - Math.exp(-dt / 32)); wasAt = h.t; raw = start + spun;
			const n = clamp(Math.round(raw / step), 0, max);
			// Few positions pull like notches. Many run smoothly.
			let to = soft(raw);
			if (notched) { const o = clamp((raw - n * step) / (step / 2), -1.6, 1.6); to = n * step + Math.sign(o) * Math.abs(o) ** 2.4 * step * 0.34; }
			a.x = a.to = to; put(n, true); wake();
		},
		up(h, cancelled, e) {
			held = false; press.to = 0; speed *= Math.exp(-(e.timeStamp - wasAt) / 32);
			if (cancelled || !h.dragged) speed = 0;
			a.v = clamp(speed, -1400, 1400); set((raw + a.v * 0.13) / (SWEEP / max));
		},
	}, s.signal);
	set(value, false);
	return { set: (v) => set(v, false), destroy: s.end };
}
