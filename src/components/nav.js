import { icon } from "../icons.js";
import { clamp } from "../parts/feel.js";
import { hand } from "../parts/hand.js";
import { esc, scope } from "../parts/host.js";
import { Dots, Volume } from "../parts/liquid.js";
import { Swell } from "../parts/shapes.js";
import { part, twice, wordsIn } from "../parts/words.js";

export const about = {
	use: "Moving between a few places that are always there, or choosing one of a few words.",
	avoid: "More than six places, or actions. Actions belong in a Menu.",
	liquid: "Lies where you are. To go elsewhere it sinks, runs along the floor and rises again.",
	options: {
		items: "[{ id, label, icon?, badge? }]. A badge says this place needs you. Without icons it is a row of words.",
		value: "The id chosen at the start. The first, if left out.",
		label: "What the group is called, for a screen reader.",
		onChange: "(id) => void, when a person chooses another.",
	},
	handle: { set: "(id) moves there without calling onChange.", badge: "(id, on) shows or clears needs you." },
	example: 'mountNav(host, { label: "Places", items: [{ id: "canvas", label: "Canvas", icon: "canvas" }, { id: "tasks", label: "Tasks", icon: "tasks", badge: true }], onChange: open })',
};
const css = `.bs-nav{position:relative;display:flex;width:calc(var(--n)*84px + 14px);max-width:100%;overflow:clip;padding:6px;background:var(--bs-paper);border:1px solid var(--bs-rule);border-radius:24px;box-shadow:0 5px 22px #3a2e280f;cursor:pointer}
.bs-nav>button,.bs-nav>div>span{position:relative;display:grid;justify-items:center;gap:2px;flex:0 1 84px;min-width:0;padding:8px 0 7px;font-size:12px;line-height:1.45;border-radius:18px}
.bs-nav>div{display:flex;padding:6px}
.bs.bs-nav>button{color:transparent;font-size:12px;padding:8px 0 7px;outline-offset:-4px}
.bs-nav.is-words{width:max-content}
.bs-nav.is-words>button,.bs-nav.is-words>div>span{flex:0 0 auto;padding:7px 13px;font-size:14px}
.bs-nav i{position:absolute;top:6px;left:calc(50% + 9px);width:9px;height:9px;border-radius:9px;background:var(--bs-ask-mid);box-shadow:0 0 0 2px var(--bs-paper)}
.bs-nav b{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media (max-width:420px){.bs-nav.is-words>button,.bs-nav.is-words>div>span{padding:7px 9px}}`;

/** @param {Element} host
 * @param {{ items: { id: string, label: string, icon?: string, badge?: boolean }[], value?: string, label?: string, onChange?: (id: string) => void }} options
 * @returns {{ set(id: string): void, badge(id: string, on: boolean): void, destroy(): void }} */
export function mountNav(host, { items, value = items[0]?.id, label = "Navigation", onChange = () => {} }) {
	const s = scope(host, "nav", css), { el } = s, words = !items.some((it) => it.icon), inner = (it) => `${it.icon ? icon(it.icon) : ""}${esc(it.label)}`;
	el.classList.add("bs-hold"); el.classList.toggle("is-words", words);
	el.style.setProperty("--n", items.length); el.setAttribute("role", "group"); el.setAttribute("aria-label", label);
	el.innerHTML = items.map((it) => `<button type="button">${inner(it)}</button>`).join("") + twice(items.map((it) => `<span>${inner(it)}</span>`).join(""));
	const buttons = [...el.querySelectorAll("button")], wet = el.lastElementChild, dry = wet.previousElementSibling, swell = new Swell(), dots = new Dots(s, el, dry), volume = new Volume((x, y) => [x, el.clientHeight - y]);
	const index = (id) => { const i = items.findIndex((it) => it.id === id); if (i < 0) throw new RangeError(`Nav has no item "${id}"`); return i; };
	let at = index(value), grab = 0;
	const box = (i) => [buttons[i].offsetLeft, buttons[i].offsetLeft + buttons[i].offsetWidth], mid = (i) => (box(i)[0] + box(i)[1]) / 2, wide = (i) => (box(i)[1] - box(i)[0]) / 2 + 1;
	const wake = s.clock((dt) => {
		const moving = swell.step(dt), high = el.clientHeight;
		dots.stir(swell.rush * 0.8);
		const busy = dots.step(dt, swell.fill(volume, high - 4)) || moving;
		part(dry, wet, swell.path((x, y) => [x, high + 1 - y * (high - 4)]));
		return busy;
	});
	const badge = (id, on) => {
		const b = buttons[index(id)];
		for (const old of b.querySelectorAll("i,b")) old.remove();
		if (on) b.insertAdjacentHTML("beforeend", "<i></i><b>, needs you</b>");
	};
	const go = (i, tell) => {
		const news = i !== at;
		at = i;
		buttons.forEach((b, j) => (j === at ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
		swell.go(mid(i), wide(i)); wake();
		if (news && tell) onChange(items[i].id);
	};
	s.resize(el, () => { swell.size(el.clientWidth); swell.put(mid(at), wide(at)); dots.words = wordsIn(wet); wake(); });
	const near = (x) => buttons.reduce((best, _, i) => (Math.abs(mid(i) - x) < Math.abs(mid(best) - x) ? i : best), 0), local = (h) => h.x - el.getBoundingClientRect().left;
	hand(el, {
		down(h) { const x = local(h), [l, r] = box(at); dots.press(x, h.y - el.getBoundingClientRect().top); swell.poke(x, 4); grab = x > l && x < r ? x - (l + r) / 2 : 0; wake(); },
		move(h) {
			if (!h.dragged) return;
			swell.held = true;
			const x = clamp(local(h) - grab, mid(0), mid(items.length - 1));
			swell.go(x, wide(near(x))); wake();
		},
		up(h, cancelled) { swell.held = false; go(cancelled ? at : near(h.dragged ? local(h) - grab + h.vx * 0.08 : local(h)), true); },
	}, s.signal);
	buttons.forEach((b, i) => s.on(b, "click", (e) => { if (e.detail === 0) go(i, true); }));
	s.on(el, "keydown", (e) => {
		const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
		if (way) { e.preventDefault(); const i = (at + way + items.length) % items.length; go(i, true); buttons[i].focus(); }
	});
	for (const it of items) if (it.badge) badge(it.id, true);
	go(at, false);
	return { set: (id) => go(index(id), false), badge, destroy: s.end };
}
