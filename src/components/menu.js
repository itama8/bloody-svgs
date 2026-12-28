import { icon } from "../icons.js";
import { clamp, f } from "../parts/feel.js";
import { hand } from "../parts/hand.js";
import { dress, esc, scope } from "../parts/host.js";
import { Dots, Volume } from "../parts/liquid.js";
import { Spring } from "../parts/motion.js";
import { Swell } from "../parts/shapes.js";
import { part, twice, wordsIn } from "../parts/words.js";

export const about = {
	use: "A button that opens into a list of actions. Click it, or press, slide and let go in one move.",
	avoid: "Moving between places. That is a Nav. More than nine rows need a search instead.",
	liquid: "A tongue from the left wall, under the row you point at.",
	options: {
		label: "The word on the button.",
		icon: "The icon beside it. A plus, if left out.",
		items: "[{ id, label, icon?, key? }]. `key` is a letter that picks the row while the menu is open.",
		onPick: "(id) => void",
	},
	handle: { open: "() opens it.", close: "() closes it." },
	example: 'mountMenu(host, { label: "Add", items: [{ id: "note", label: "Note", icon: "note", key: "N" }], onPick: add })',
};
const ROW = 40, PAD = 8, WIDE = 230;
const css = `.bs-menu{position:relative;height:44px;width:max-content}
.bs-menu .shade{position:absolute;left:0;top:0;width:${WIDE}px;filter:drop-shadow(0 1px 1px #3a2e281c) drop-shadow(0 8px 18px #3a2e2820);pointer-events:none}
.bs-menu.is-open{z-index:3}
.bs-menu .panel{position:relative;background:var(--bs-paper);pointer-events:auto}
.bs-menu .opener{position:absolute;left:0;top:0;z-index:1;display:flex;align-items:center;gap:8px;height:44px;padding:0 18px;justify-content:center;border-radius:22px;font-weight:550;white-space:nowrap}
.bs-menu .list{position:absolute;inset:0;padding:${PAD}px}
.bs-menu .list button,.bs-menu .list>div>span{position:relative;display:flex;align-items:center;gap:12px;width:100%;height:${ROW}px;padding:0 12px;border-radius:14px;text-align:left;outline-offset:-2px}
.bs-menu .list button{color:transparent}
.bs-menu .list>div{padding:${PAD}px}
.bs-menu kbd{margin-left:auto;font:12px ui-monospace,monospace;opacity:.65}`;

/** @param {Element} host
 * @param {{ label: string, icon?: string, items: { id: string, label: string, icon?: string, key?: string }[], onPick?: (id: string) => void }} options
 * @returns {{ open(): void, close(): void, destroy(): void }} */
export function mountMenu(host, { label, icon: sign = "plus", items, onPick = () => {} }) {
	const s = scope(host, "menu", css), { el } = s, H = items.length * ROW + 2 * PAD, inner = (it) => `${it.icon ? icon(it.icon) : ""}${esc(it.label)}${it.key ? `<kbd>${esc(it.key)}</kbd>` : ""}`;
	el.innerHTML = `<div class="shade"><div class="panel" data-css="height:${H}px"><button type="button" class="opener bs-hold" aria-haspopup="menu" aria-expanded="false">${icon(sign)}<span>${esc(label)}</span></button><div class="list" role="menu" aria-label="${esc(label)}">${items.map((it) => `<button type="button" role="menuitem" tabindex="-1">${inner(it)}</button>`).join("")}${twice(items.map((it) => `<span>${inner(it)}</span>`).join(""))}</div></div></div>`;
	dress(el);
	const panel = el.querySelector(".panel"), opener = el.querySelector(".opener"), word = opener.querySelector("span"), list = el.querySelector(".list"), buttons = [...list.querySelectorAll("button")], dry = list.querySelector(".bs-dry"), wet = list.querySelector(".bs-wet");
	const grow = new Spring(0, 0.36, 0.55), show = new Spring(0, 0.2, 0), swell = new Swell(14), dots = new Dots(s, list, dry), volume = new Volume((y, x) => [x, y]), rowMid = (i) => PAD + ROW / 2 + i * ROW;
	swell.size(H);
	let open = false, at = -1, said = 0, wide = 104;
	const wake = s.clock((dt) => {
		const moving = [grow.step(dt), show.step(dt), swell.step(dt)].some(Boolean);
		dots.stir(swell.rush * 0.8);
		swell.up = clamp(show.x, 0, 1);
		const busy = dots.step(dt, swell.fill(volume, WIDE - 6)) || moving, g = Math.max(-0.05, grow.x), c = clamp(g * 1.6 - 0.4, 0, 1);
		panel.style.clipPath = `inset(0 ${f((WIDE - wide) * (1 - g))}px ${f((H - 44) * (1 - g))}px 0 round ${f(22 - 2 * clamp(g, 0, 1))}px)`;
		list.style.opacity = f(c); opener.style.opacity = f(1 - clamp(g * 3, 0, 1));
		list.style.visibility = open || g > 0.05 ? "visible" : "hidden";
		opener.style.pointerEvents = open ? "none" : "auto";
		part(dry, wet, swell.path((y, x) => [x * (WIDE - 6) - 1, y]));
		return busy;
	});
	s.resize(opener, () => { wide = Math.min(WIDE, opener.offsetWidth); el.style.width = `${wide}px`; wake(); });
	const rowAt = (h) => { const b = list.getBoundingClientRect(), i = Math.floor((h.y - b.top - PAD) / ROW); return h.x > b.left - 20 && h.x < b.right + 20 && i >= 0 && i < items.length ? i : -1; };
	const point = (i) => {
		if (i === at) return;
		if (i >= 0) { const y = rowMid(i); if (at < 0 && show.x < 0.05) { swell.up = 0; swell.put(y, ROW / 2 + 0.5); dots.stir(0.35); } else swell.go(y, ROW / 2 + 0.5); }
		at = i; show.to = i < 0 ? 0 : 1; wake();
	};
	const set = (now, back = false) => {
		open = now; if (now) dots.words = wordsIn(wet);
		el.classList.toggle("is-open", now); grow.to = now ? 1 : 0; grow.bounce = now ? 0.55 : 0.25; opener.setAttribute("aria-expanded", String(now));
		if (!now) { at = -1; show.to = 0; if (back) opener.focus({ preventScroll: true }); }
		wake();
	};
	const pick = (i) => {
		swell.poke(rowMid(i), 3); dots.press(40, rowMid(i), 0.6); wake();
		s.after(160, () => { const mine = ++said; word.textContent = items[i].label; set(false, true); onPick(items[i].id); s.after(1300, () => { if (mine === said) word.textContent = label; }); });
	};
	let since = 0;
	hand(opener, {
		down(h) { since = h.t; set(true); },
		move(h) { if (h.dragged) point(rowAt(h)); },
		up(h, cancelled, e) {
			if (cancelled) return set(false);
			const i = rowAt(h);
			if (h.dragged) i < 0 ? set(false) : pick(i);
			else if (e.timeStamp - since > 500) set(false);
		},
	}, s.signal);
	s.on(opener, "click", (e) => { if (e.detail === 0) { set(true); point(0); s.after(40, () => buttons[0].focus({ preventScroll: true })); } });
	buttons.forEach((b, i) => { s.on(b, "pointerenter", () => open && point(i)); s.on(b, "click", () => open && (point(i), pick(i))); });
	s.on(el, "keydown", (e) => {
		if (!open) return;
		const to = { ArrowDown: at + 1, ArrowUp: at < 0 ? items.length - 1 : at - 1, Home: 0, End: items.length - 1 }[e.key];
		if (to !== undefined) { e.preventDefault(); const i = (to + items.length) % items.length; point(i); buttons[i].focus(); }
		else if (e.key === "Escape") set(false, true);
		else if (e.key === "Tab") set(false);
		else { const i = items.findIndex((it) => it.key?.toLowerCase() === e.key.toLowerCase()); if (i >= 0) { point(i); pick(i); } }
	});
	s.on(document, "pointerdown", (e) => { if (open && !e.composedPath().includes(panel)) set(false); });
	wake();
	return { open: () => set(true), close: () => set(false), destroy: s.end };
}
