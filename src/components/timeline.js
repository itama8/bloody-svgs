import { calm, clamp, f, feel } from "../parts/feel.js";
import { esc, scope } from "../parts/host.js";
import { Dots, ROOM, Volume } from "../parts/liquid.js";
import { Spring } from "../parts/motion.js";
import { Drop, lobes } from "../parts/shapes.js";

export const about = {
	use: "Going back over a conversation: every exchange along a line, and under it the draft it made. Which exchange you see and which draft you see are chosen apart.",
	avoid: "Work being gone through, which is Steps. A date or an amount, which is a Path. More than about a hundred exchanges.",
	liquid: "One bead lies on the exchange you are at, and a smaller one on the draft. They run along the line to the next. While an answer is on its way, the bead waits at the end and churns.",
	options: {
		steps: "[{ id, label, draft? }]. `draft` is what its draft is called, if it made one.",
		value: "The id of the exchange you are at. The first, if left out, and null for none.",
		draft: "The id of the exchange whose draft you are at. None, if left out.",
		pending: "true while an answer is on its way, or a few words saying so. Nothing can be chosen until it is there.",
		look: '"moons", "stars", "comets", "pods" or "prism": what the marks are drawn as.',
		mark: "(kind, step, on) => SVG drawn around 0,0, in place of a look. `kind` is step or draft, and `on` goes from 0 to 1 as it is chosen. Only artwork you trust.",
		label: "What the line is of, for a screen reader.",
		onChange: "({ value, draft }) => void, when a person chooses.",
	},
	handle: { set: "(id) goes to an exchange. ({ steps, value, draft, pending, look }) changes any of them, and what you leave out stays. Neither calls onChange." },
	example: 'const line = mountTimeline(host, { label: "Site report", steps: [{ id: "a", label: "Write it up", draft: "Draft 1" }, { id: "b", label: "Shorter, please" }], draft: "a", onChange: show });\nline.set({ pending: "Writing the second draft" });',
};
const TALK = 22, DRAFT = 60, css = `.bs-timeline{overflow:auto hidden;scrollbar-width:thin}
.bs-timeline .track{position:relative;display:flex;min-width:calc(var(--n)*56px)}
.bs-timeline .step{position:relative;flex:1 1 0;min-width:56px;max-width:120px;height:86px}
.bs.bs-timeline button{position:relative;display:block;width:100%;height:43px;border-radius:12px}
.bs-timeline button:focus-visible{outline-offset:-3px}
.bs-timeline button[aria-disabled=true]{cursor:default}
.bs-timeline svg{position:absolute;overflow:visible;pointer-events:none;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.bs-timeline .strand{left:0;top:${TALK}px;width:100%;height:1px;opacity:.5}
.bs-timeline .marks{left:50%;top:0;width:1px;height:1px}
.bs-timeline .marks .fill{fill:currentColor;stroke:none}
.bs-timeline .marks .tint{fill:currentColor;fill-opacity:.2}
.bs-timeline .marks .stem{stroke:var(--bs-ink)}
.bs-timeline .marks .dots{stroke-dasharray:.1 3.5}
.bs-timeline button:hover:not([aria-disabled=true],[aria-pressed=true]){background:var(--bs-well)}
.bs-timeline .say{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;

/** A closed curve that looks drawn by hand. The seed keeps each one's shape, so every exchange has its own. */
function blob(rx, ry, seed) {
	const odd = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, n = 7;
	const points = Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832 + odd(seed) * 0.8, far = 1 + (odd(seed * 3 + i) - 0.5) * 0.26; return [Math.cos(a) * rx * far, Math.sin(a) * ry * far]; });
	const at = (i) => points[(i + n) % n], near = (i, way) => at(i).map((v, k) => f(v + (way * (at(i + 1)[k] - at(i - 1)[k])) / 6));
	return `M${at(0).map(f)}${points.map((_, i) => `C${near(i, 1)} ${near(i + 1, -1)} ${at(i + 1).map(f)}`).join("")}Z`;
}
const turn = (deg, size, inner) => `<g transform="rotate(${f(deg)}) scale(${f(size)})">${inner}</g>`;
/** The marks, around 0,0. `on` springs from 0 to 1 as one is chosen, so it may pass 1 on the way. `i` is which it is. */
const looks = {
	// A crescent that waxes to full. Its draft is a small moon that swings down into place.
	moons: {
		step(on) { const lit = clamp(0.24 + on * 0.76, 0, 1); return turn(0, 1 + on * 0.12, `<circle r="7"/><path class="fill" d="M0-7A7 7 0 0 0 0 7A${f(Math.abs(1 - 2 * lit) * 7)} 7 0 0 ${lit > 0.5 ? 0 : 1} 0-7"/>`); },
		draft: (on) => `<g transform="rotate(${f(24 * (1 - on))} 0 ${TALK - DRAFT})"><circle r="3.5"${on > 0.5 ? ' class="fill"' : ""}/></g>`,
	},
	// A star a little off the line, that turns and comes level. Its draft hangs from it.
	stars: {
		step: (on, i) => `<g transform="translate(0 ${f((i % 2 ? 3 : -3) * (1 - on))})">${turn(90 * on, 1 + on * 0.25, '<path class="fill" d="M0-7.500 1.700-1.700 7.500 0 1.700 1.700 0 7.500-1.700 1.700-7.500 0-1.700-1.700Z"/>')}</g>`,
		draft: (on) => `<path class="stem dots" d="M0-24V${f(-11 + 5 * on)}"/><circle cy="${f(-5 + 5 * on)}" r="3.5"/>`,
	},
	// A charted star that throws out rays. Its draft is a comet that comes down with its tail behind it.
	comets: {
		step: (on) => `<circle r="4.5"/><circle class="fill" r="${f(1.4 + on)}"/>${on > 0.05 ? turn(-45 * (1 - on), 1, `<path d="${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4, to = 6.5 + 3 * on; return `M${f(Math.cos(a) * 6.5)} ${f(Math.sin(a) * 6.5)}L${f(Math.cos(a) * to)} ${f(Math.sin(a) * to)}`; }).join("")}"/>`) : ""}`,
		draft: (on) => { const x = 7 * (1 - on), y = -9 * (1 - on), long = 7 + 7 * on; return `<circle class="fill" cx="${f(x)}" cy="${f(y)}" r="${f(2.8 + on * 0.6)}"/><path d="M${f(x)} ${f(y)}l${f(long * 0.62)} ${f(-long * 0.79)}"/>`; },
	},
	// A soft shape with a smaller one budding from it, that drops when chosen. The neck thins as it goes.
	pods: {
		step: (on, i) => turn(0, 1 + on * 0.1, `<path class="tint" d="${blob(9.5, 7, i * 13 + 1)}"/>`),
		draft: (on, i) => { const y = -13 + 13 * on, w = Math.max(0.6, 3 - 2.4 * on); return `<path class="stem" d="M${f(-w)}-29Q${f(-w * 0.4)} ${f((y - 34) / 2)} ${f(-w)} ${f(y - 5)}M${f(w)}-29Q${f(w * 0.4)} ${f((y - 34) / 2)} ${f(w)} ${f(y - 5)}"/><g transform="translate(0 ${f(y)})"><path class="tint" d="${blob(6, 4.6, i * 13 + 57)}"/></g>`; },
	},
	// Glass that turns over. Its draft is the light leaving it: one ray, which opens into three.
	prism: {
		step: (on) => turn(180 * on, 1 + on * 0.1, '<path class="tint" d="M0-7.500 7.500 5.500H-7.500Z"/>'),
		draft: (on) => `<path class="stem" d="M0-26V-12"/>${on > 0.05 ? `<path d="${[-1, 0, 1].map((way) => `M0-9l${f(way * 6 * on)} ${f(15 * on)}`).join("")}"/>` : ""}`,
	},
};

/** @typedef {{ id: string, label: string, draft?: string }} Step */
/** @typedef {"moons" | "stars" | "comets" | "pods" | "prism"} Look */
/** @param {Element} host
 * @param {{ steps: Step[], value?: string | null, draft?: string | null, pending?: boolean | string, look?: Look, mark?: (kind: "step" | "draft", step: Step, on: number) => string, label?: string, onChange?: (at: { value: string | null, draft: string | null }) => void }} options
 * @returns {{ set(next: string | null | { steps?: Step[], value?: string | null, draft?: string | null, pending?: boolean | string, look?: Look }): void, destroy(): void }} */
export function mountTimeline(host, { steps, value = steps[0]?.id ?? null, draft = null, pending = false, look = "moons", mark, label = "Conversation", onChange = () => {} }) {
	const s = scope(host, "timeline", css), { el } = s;
	el.setAttribute("role", "group"); el.setAttribute("aria-label", label);
	el.innerHTML = '<div class="track"><svg class="strand" aria-hidden="true"><path/></svg></div><span class="say" role="status"></span>';
	const [track, say] = el.children, strand = track.querySelector("path");
	/** A bead that lies at one place in a row, and runs along it. */
	const bead = (y, r) => {
		const drop = new Drop(), size = new Spring(0, 0.3, 0.7), dots = new Dots(s, track, null), volume = new Volume((along, up, high = 0) => [drop.a.x + along, y + high / 2 - up]);
		return {
			drop, dots, x: 0,
			to(x) { size.to = x === undefined ? 0 : 1; if (x === undefined) return; this.x = x; size.x < 0.1 ? drop.put(x - r, x + r) : drop.go(x - r, x + r); dots.words = [[x, y, 5, 3]]; },
			put(x) { if (x === undefined) return; this.x = x; drop.put(x - r, x + r); dots.words = [[x, y, 5, 3]]; },
			step(dt) {
				const moving = [drop.step(dt), size.step(dt)].some(Boolean), long = Math.max(0, drop.b.x - drop.a.x), now = r * clamp(size.x, 0, 1.1) * Math.min(1, (2 * r) / Math.max(2 * r, long)) ** 0.3;
				return dots.step(dt, volume.set(long, 24, (k) => (now < 1 ? 0 : 2 * lobes((k / 23) * long - now, long - 2 * now, now, now, now * 0.5)), ((Math.PI * r * r) / ROOM) * clamp(size.x, 0, 1))) || moving;
			},
		};
	};
	const talk = bead(TALK, 14), under = bead(DRAFT, 10);
	let rows = [], ghost, centres = [], wide = 0, seen = true, ripple;

	const find = (list, id, what) => { if (id === null) return -1; const i = list.findIndex((it) => it.id === id); if (i < 0) throw new RangeError(`Timeline has no step "${id}"`); if (what === "draft" && !list[i].draft) throw new RangeError(`Step "${id}" has no draft`); return i; };
	const known = (name) => { if (!mark && !Object.hasOwn(looks, name)) throw new RangeError(`No look "${esc(name)}". There are ${Object.keys(looks).join(", ")}`); return name; };
	/** Draws one row's marks as they are now. A chosen one is light where the liquid lies under it. */
	const paint = (row, i) => {
		const shown = (kind, on, y, wet) => `<g transform="translate(0 ${y})" style="color:color-mix(in srgb,var(--bs-${wet ? "on" : "yours"}) ${f(clamp(on, 0, 1) * 100)}%,var(--bs-ink))">${mark ? mark(kind, row.step, clamp(on, 0, 1)) : looks[look][kind](on, i)}</g>`;
		row.marks.innerHTML = `<g transform="translate(0 ${TALK}) scale(${f(Math.max(0, row.in.x))}) translate(0 ${-TALK})">${shown("step", row.step_.x, TALK, !pending)}${row.step.draft ? shown("draft", row.draft_.x, DRAFT, true) : ""}</g>`;
	};
	/** The line between the marks. It lifts over the bead as that runs, and rings where a draft was picked. */
	const line = () => {
		const mid = (talk.drop.a.x + talk.drop.b.x) / 2, lift = -7 * talk.drop.rush, near = [];
		if (lift < -0.05) near.push([mid, 70, (x) => lift * Math.exp(-(((x - mid) / 24) ** 2))]);
		if (ripple) {
			const { x: from, t } = ripple, strong = 5 * Math.min(1, t / 0.1) * Math.exp(-3.4 * t) * (1 - t);
			near.push([from, 130, (x) => { const far = Math.abs(x - from); return strong * Math.exp(-((far / (16 + 46 * t)) ** 2)) * Math.cos(6.2832 * (far / 44 - 2.1 * t)); }]);
		}
		let d = "";
		for (let i = 1; i < centres.length; i++) {
			const a = centres[i - 1] + 12, b = centres[i] - 12, bends = near.filter(([x, reach]) => b > x - reach && a < x + reach);
			if (b <= a) continue;
			const n = bends.length ? Math.ceil((b - a) / 4) : 1;
			for (let k = 0; k <= n; k++) { const x = a + ((b - a) * k) / n; d += `${k ? "L" : "M"}${f(x)} ${f(bends.reduce((y, [, , at]) => y + at(x), 0))}`; }
		}
		strand.setAttribute("d", d);
	};
	const wake = s.clock((dt) => {
		let busy = [talk.step(dt), under.step(dt)].some(Boolean);
		rows.forEach((row, i) => { if ([row.step_, row.draft_, row.in].map((it) => it.step(dt)).some(Boolean)) { busy = true; row.wet = false; } else if (row.wet) return; else row.wet = true; paint(row, i); });
		if (ripple && ((ripple.t += dt * feel.speed * 1.2) >= 1 || calm.matches)) ripple = undefined;
		line();
		return busy || Boolean(ripple);
	});
	const measure = () => { wide = track.clientWidth; centres = [...rows.map((row) => row.el), ...(ghost ? [ghost] : [])].map((it) => it.offsetLeft + it.offsetWidth / 2); };
	const places = () => { const at = steps.findIndex((it) => it.id === value), on = steps.findIndex((it) => it.id === draft); return [centres[pending ? steps.length : at], centres[on], at, on]; };
	const reveal = (x) => { if (x !== undefined && el.scrollWidth > el.clientWidth) el.scrollLeft = x - el.clientWidth / 2; };
	const choose = (kind, id) => {
		if (pending) return;
		const again = id === (kind === "step" ? value : draft), x = centres[steps.findIndex((it) => it.id === id)];
		// Pressing the one you are at answers too, so the press is never lost.
		if (kind === "draft" || again) ripple = { x, t: 0 };
		if (again) { (kind === "step" ? talk : under).dots.press(x, kind === "step" ? TALK : DRAFT); wake(); return; }
		kind === "step" ? (value = id) : (draft = id);
		settle(); onChange({ value, draft });
	};
	const button = (kind, step) => {
		const b = document.createElement("button");
		b.type = "button"; b.title = kind === "step" ? step.label : step.draft; b.setAttribute("aria-label", b.title); b.dataset.kind = kind;
		s.on(b, "click", () => choose(kind, step.id));
		return b;
	};
	const build = (comes) => {
		const had = new Map(rows.map((row) => [row.step.id, row]));
		rows = steps.map((step) => {
			const old = had.get(step.id);
			if (old && old.step.label === step.label && old.step.draft === step.draft) { had.delete(step.id); old.step = step; return old; }
			const box = document.createElement("div");
			box.className = "step"; box.innerHTML = '<svg class="marks" aria-hidden="true"></svg>';
			box.append(button("step", step), ...(step.draft ? [button("draft", step)] : []));
			return { step, el: box, marks: box.firstElementChild, step_: new Spring(old?.step_.x ?? 0, 0.42, 1.6), draft_: new Spring(old?.draft_.x ?? 0, 0.42, 1.6), in: new Spring(comes && !old ? 0.2 : 1, 0.42, 1.6), wet: false };
		});
		for (const old of had.values()) old.el.remove();
		if (pending && !ghost) { ghost = document.createElement("div"); ghost.className = "step"; ghost.setAttribute("aria-hidden", "true"); }
		else if (!pending && ghost) { ghost.remove(); ghost = undefined; }
		// Only what is out of place is moved, so a focused button keeps its focus.
		// They come after the liquid, so the marks lie on it.
		let after = under.dots.canvas;
		for (const it of [...rows.map((row) => row.el), ...(ghost ? [ghost] : [])]) { if (after.nextElementSibling !== it) after.after(it); after = it; }
		track.style.setProperty("--n", rows.length + (ghost ? 1 : 0));
		measure();
	};
	const settle = () => {
		const [x, y, at, on] = places();
		rows.forEach((row, i) => {
			row.in.to = 1; row.step_.to = i === at ? 1 : 0; row.draft_.to = i === on ? 1 : 0; row.wet = false;
			for (const b of row.el.querySelectorAll("button")) { b.setAttribute("aria-pressed", String(i === (b.dataset.kind === "step" ? at : on))); b.setAttribute("aria-disabled", String(Boolean(pending))); }
		});
		talk.to(x); under.to(y);
		talk.dots.flow = pending && seen ? 0.25 : 0;
		el.setAttribute("aria-busy", String(Boolean(pending)));
		const words = pending ? (pending === true ? "An answer is on its way" : pending) : "";
		if (say.textContent !== words) say.textContent = words;
		wake();
	};
	const check = (next) => { find(next.steps, next.value); find(next.steps, next.draft, "draft"); known(next.look); return next; };
	const set = (next) => {
		const { steps: list = steps, ...rest } = next === null || typeof next === "string" ? { value: next } : next;
		// What was chosen before may have gone with its step. What is asked for now must be there.
		const all = check({ steps: list, value: list.some((it) => it.id === value) ? value : null, draft: list.some((it) => it.id === draft && it.draft) ? draft : null, pending, look, ...rest });
		const was = [value, draft, pending];
		({ steps, value, draft, pending, look } = all);
		build(true); settle();
		const [x, y] = places();
		if (draft !== was[1] && y !== undefined) ripple = { x: y, t: 0 };
		if (value !== was[0] || pending !== was[2]) reveal(x); else if (draft !== was[1]) reveal(y);
	};
	try { check({ steps, value, draft, look }); } catch (error) { s.end(); throw error; }
	build(false); settle(); reveal(places()[0]);
	s.resize(track, () => { if (track.clientWidth === wide) return; measure(); const [x, y] = places(); talk.put(x); under.put(y); wake(); });
	s.seen(el, (now) => { seen = now; talk.dots.flow = pending && seen ? 0.25 : 0; wake(); });
	s.on(el, "keydown", (e) => {
		const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key], kind = e.target.dataset?.kind;
		if (!way || !kind) return;
		e.preventDefault();
		const all = [...el.querySelectorAll(`button[data-kind=${kind}]`)], to = all[all.indexOf(e.target) + way];
		to?.focus();
	});
	return { set, destroy: s.end };
}
