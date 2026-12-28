import { clamp, f } from "../parts/feel.js";
import { hand } from "../parts/hand.js";
import { dress, esc, scope } from "../parts/host.js";
import { Dots, Volume } from "../parts/liquid.js";
import { Spring } from "../parts/motion.js";
import { Tank } from "../parts/shapes.js";

export const about = {
	use: "One thing that is on or off, and takes effect at once.",
	avoid: "A choice between two named things. That is a Nav of words.",
	liquid: "On. It shoots up when you turn it on, and drains when you turn it off.",
	options: { label: "What is on or off.", value: "true or false.", onChange: "(on) => void" },
	handle: { set: "(on) turns it without calling onChange." },
	example: 'mountSwitch(host, { label: "Snap things into line", value: true, onChange: setSnap })',
};
const css = `.bs-switch{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:56px;padding-right:9px}
.bs-switch button{position:relative;flex:none;width:72px;height:40px;border-radius:20px}
.bs-switch .bs-dots{inset:0 auto auto -12px;width:96px;height:40px}
.bs-switch svg{position:absolute;inset:0;display:block;width:72px;height:40px;overflow:visible}`;

/** @param {Element} host
 * @param {{ label: string, value?: boolean, onChange?: (on: boolean) => void }} options
 * @returns {{ set(on: boolean): void, destroy(): void }} */
export function mountSwitch(host, { label, value = false, onChange = () => {} }) {
	const s = scope(host, "switch", css);
	s.el.innerHTML = `<span>${esc(label)}</span><button type="button" role="switch" class="bs-hold" aria-label="${esc(label)}"><svg viewBox="0 0 72 40" aria-hidden="true"><rect fill="color-mix(in srgb, var(--bs-ink) 17%, transparent)"/></svg><svg viewBox="0 0 72 40" aria-hidden="true"><circle r="15" cy="20" fill="var(--bs-on)" data-css="filter:drop-shadow(0 1px 1.5px #0004)"/></svg></button>`;
	dress(s.el);
	const el = s.el.lastElementChild, wall = el.querySelector("rect"), ball = el.querySelector("circle"), dots = new Dots(s, el, el.lastElementChild);
	const x = new Spring(value ? 52 : 20, 0.34, 0.4), lead = new Spring(0, 0.15, 0.3), tank = new Tank(value ? 1.3 : -0.12);
	let on = value, held = false, from = 0, edge = 0;
	const volume = new Volume((u, v) => [12 + edge + u, 40 - v]);
	const wake = s.clock((dt) => {
		// The container reaches out first. The ball follows, and as it lands the container comes back.
		if (!held) { const left = Math.abs(x.to - x.x); lead.to = left > 9 ? Math.sign(x.to - x.x) * 8 : 0; lead.time = lead.to ? 0.13 : 0.32; }
		const moving = [x, lead, tank].map((it) => it.step(dt)).some(Boolean), l = lead.x, x0 = Math.min(l, 0) + Math.max(l, 0) * 0.22, x1 = 72 + Math.max(l, 0) + Math.min(l, 0) * 0.22, thin = Math.min(1.6, Math.abs(l) * 0.17);
		for (const [k, v] of Object.entries({ x: x0, width: x1 - x0, y: thin, height: 40 - 2 * thin, rx: 20 - thin })) wall.setAttribute(k, f(v));
		edge = x0; ball.setAttribute("cx", f(x.x));
		dots.canvas.style.clipPath = `inset(${f(thin)}px ${f(84 - x1)}px ${f(thin)}px ${f(12 + x0)}px round ${f(20 - thin)}px)`;
		return dots.step(dt, tank.fillDots(volume, x1 - x0)) || moving;
	});
	const set = (v, tell) => {
		const under = clamp(x.x / 72, 0.2, 0.8), news = v !== on;
		if (news) v ? tank.fill(1.3, under) : tank.drain(under);
		on = v; el.setAttribute("aria-checked", String(v)); x.to = v ? 52 : 20; wake();
		if (news && tell) onChange(v);
	};
	hand(el, {
		down() { held = true; from = x.x; lead.time = 0.16; lead.to = on ? -3 : 3; wake(); },
		move(h) {
			if (!h.dragged) return;
			const to = from + h.x - h.x0, inside = clamp(to, 20, 52), past = to - inside;
			x.x = x.to = inside; x.v = 0; lead.to = past ? Math.sign(past) * 9 * (1 - Math.exp(-Math.abs(past) / 30)) : clamp(h.vx / 90, -7, 7); wake();
		},
		up(h, cancelled) { held = false; set(cancelled ? on : h.dragged ? x.x + h.vx * 0.06 > 36 : !on, true); },
	}, s.signal);
	s.on(el, "click", (e) => { if (e.detail === 0) set(!on, true); });
	set(on, false);
	return { set: (v) => set(Boolean(v), false), destroy: s.end };
}
