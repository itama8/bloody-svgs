import { icon } from "../icons.js";
import { clamp, feel, f } from "../parts/feel.js";
import { hand } from "../parts/hand.js";
import { dress, esc, scope } from "../parts/host.js";
import { Dots, Volume } from "../parts/liquid.js";
import { Spring } from "../parts/motion.js";
import { lobes } from "../parts/shapes.js";

export const about = {
	use: "A surface you press anywhere to act at that spot. Press, push toward a choice, let go.",
	avoid: "Actions that have no place. Use a Menu. It needs about 240 pixels each way.",
	liquid: "A drop at the spot, which reaches for the choice you push toward.",
	options: {
		label: "What the surface is, for a screen reader.",
		items: "[{ id, label, icon }], three to six.",
		onPick: "(id, { x, y }) => void. The spot is in pixels from the surface's corner.",
	},
	handle: {},
	example: 'mountSpotMenu(host, { label: "Canvas", items: [{ id: "ask", label: "Ask", icon: "chat" }, { id: "note", label: "Note", icon: "note" }, { id: "link", label: "Link", icon: "link" }], onPick: (what, where) => add(what, where) })',
};
const FAR = 82;
const css = `.bs-spot-menu{position:relative;height:100%;min-height:240px;cursor:crosshair;overflow:hidden;border-radius:18px}
.bs-spot-menu>div{position:absolute;left:-32px;top:-32px;display:grid;place-content:center;justify-items:center;gap:1px;width:64px;height:64px;border-radius:50%;font-size:12px;opacity:0;will-change:transform;pointer-events:none}
.bs-spot-menu>div.is-on{color:var(--bs-on);text-shadow:0 0 2px var(--bs-yours-edge),0 0 2px var(--bs-yours-edge),0 0 4px var(--bs-yours-edge)}`;

/** @param {Element} host
 * @param {{ label: string, items: { id: string, label: string, icon: string }[], onPick?: (id: string, at: { x: number, y: number }) => void }} options
 * @returns {{ destroy(): void }} */
export function mountSpotMenu(host, { label, items, onPick = () => {} }) {
	const s = scope(host, "spot-menu", css), { el } = s, many = items.length;
	el.classList.add("bs-hold"); el.tabIndex = 0; el.setAttribute("role", "button"); el.setAttribute("aria-label", `${label}. Enter opens a menu, arrows choose.`);
	el.innerHTML = `${items.map((it) => `<div>${icon(it.icon)}${esc(it.label)}</div>`).join("")}<output data-css="position:absolute;opacity:0" aria-live="polite"></output>`;
	dress(el);
	const dots = new Dots(s, el), petals = [...el.querySelectorAll(":scope > div")], said = el.querySelector("output");
	const grow = new Spring(0, 0.36, 0.6), core = new Spring(0, 0.3, 0.6), reach = new Spring(0, 0.3, 0.5), size = new Spring(0, 0.3, 0.6), turn = new Spring(0, 0.3, 0.3);
	let cx = 0, cy = 0, open = false, at = -1, back = 0, stays = false;
	const volume = new Volume((u, v, w) => { const x = u - back, y = v - w / 2, c = Math.cos(turn.x), q = Math.sin(turn.x); return [cx + x * c - y * q, cy + x * q + y * c]; }, (i) => [cx + Math.cos(i * 2.4) * 4, cy + Math.sin(i * 2.4) * 4]);
	const angle = (i) => ((i * 360) / many - 90) * (Math.PI / 180);
	const wake = s.clock((dt) => {
		const moving = [grow, core, reach, size, turn].map((x) => x.step(dt)).some(Boolean);
		dots.stir(clamp((Math.abs(reach.v) + Math.abs(turn.v) * 80) / 2400, 0, 0.6));
		petals.forEach((p, i) => {
			const g = grow.x, a = angle(i) - (1 - g) * 0.7;
			p.style.transform = `translate(${f(cx + Math.cos(a) * FAR * g)}px,${f(cy + Math.sin(a) * FAR * g)}px) scale(${f(clamp(g, 0, 1.2) * (i === at ? 1.08 : 1))})`;
			p.style.opacity = f(clamp(g * 1.4 - 0.2, 0, 1)); p.classList.toggle("is-on", i === at);
		});
		const r0 = Math.max(0, core.x) * (1 - 0.35 * clamp(reach.x / FAR, 0, 1)), long = Math.max(0, reach.x), r1 = Math.max(0.01, core.to && long < 40 ? r0 + (size.x - r0) * (long / 40) : size.x), neck = Math.min(r0, r1) * clamp(1 - long / (118 + 60 * feel.runny), 0.16, 1), wide = r0 + long + r1;
		back = r0;
		dots.words = at < 0 ? [] : [[cx + Math.cos(angle(at)) * FAR, cy + Math.sin(angle(at)) * FAR, 15, 15]];
		return dots.step(dt, volume.set(wide, 60, (k) => 2 * lobes((k / 59) * wide - r0, long, r0, r1, neck))) || moving;
	});
	const point = (i) => {
		if (i === at) return;
		if (i >= 0) { let to = angle(i); while (to - turn.x > Math.PI) to -= 2 * Math.PI; while (to - turn.x < -Math.PI) to += 2 * Math.PI; if (reach.x < 12) turn.set(to); else turn.to = to; }
		at = i; reach.to = i < 0 ? 0 : FAR; size.to = i < 0 ? 8 : 32;
		if (i >= 0) said.textContent = items[i].label;
		wake();
	};
	const show = (x, y) => {
		const m = FAR + 38;
		cx = clamp(x, Math.min(m, el.clientWidth / 2), Math.max(el.clientWidth - m, el.clientWidth / 2)); cy = clamp(y, Math.min(m, el.clientHeight / 2), Math.max(el.clientHeight - m, el.clientHeight / 2));
		open = true; at = -1; for (const it of [reach, size, core, grow]) it.set(0);
		dots.press(cx, cy, 0.5); core.to = 17; size.to = 8; grow.to = 1; wake();
	};
	const hide = (i) => {
		open = false; grow.to = core.to = size.to = reach.to = 0; at = -1;
		if (i >= 0) { core.set(0); reach.set(FAR); size.v = 260; dots.press(cx + Math.cos(angle(i)) * FAR, cy + Math.sin(angle(i)) * FAR, 0.8); onPick(items[i].id, { x: cx, y: cy }); }
		wake();
	};
	const toward = (dx, dy) => (Math.hypot(dx, dy) < 22 ? -1 : (Math.round(((Math.atan2(dy, dx) * 180) / Math.PI + 90) / (360 / many)) + many) % many);
	const local = (x, y) => { const b = el.getBoundingClientRect(); return [x - b.left, y - b.top]; };
	hand(el, {
		down(h) { const [x, y] = local(h.x, h.y); if (open) { stays = true; point(Math.hypot(x - cx, y - cy) > FAR + 45 ? -1 : toward(x - cx, y - cy)); } else { stays = false; show(x, y); } },
		move(h) { const [x, y] = local(h.x, h.y); point(stays ? toward(x - cx, y - cy) : toward(h.x - h.x0, h.y - h.y0)); },
		up(h, cancelled) { if (cancelled) hide(-1); else if (h.dragged || stays) hide(at); },
	}, s.signal);
	s.on(el, "pointermove", (e) => { if (open && !e.buttons) { const [x, y] = local(e.clientX, e.clientY); point(toward(x - cx, y - cy)); } });
	s.on(el, "keydown", (e) => {
		if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (open) hide(at); else { show(el.clientWidth / 2, el.clientHeight / 2); point(0); } }
		else if (open && e.key === "Escape") hide(-1);
		else if (open && e.key.startsWith("Arrow")) { e.preventDefault(); point((Math.max(at, 0) + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : many - 1)) % many); }
	});
	s.on(el, "blur", () => open && hide(-1));
	wake();
	return { destroy: s.end };
}
