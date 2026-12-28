import { clamp, f } from "../parts/feel.js";
import { esc, scope } from "../parts/host.js";
import { Dots, Volume } from "../parts/liquid.js";
import { Tank } from "../parts/shapes.js";

export const about = {
	use: "An amount against a limit, that a person reads and does not set: a budget, a quota, storage.",
	avoid: "An amount a person sets. That is a Slider. Exact comparison, which needs a chart.",
	liquid: "How much is in it. It pours in or drains when the amount changes.",
	options: {
		label: "What it holds.",
		value: "How much, from 0 to max.",
		max: "The limit. 1, if left out.",
		words: '(value) => string, said under it, such as "14 of 20 GB".',
		shape: '"jar", "tank" or "glass".',
		ask: "true when the level needs a person. It turns gold.",
	},
	handle: { set: "(value, ask?)" },
	example: 'mountVessel(host, { label: "Travel", value: 14, max: 20, words: (v) => `₹${v}k of ₹20k`, shape: "jar" })',
};
// The outline is drawn ink, on the same 48 field and with the same line as the drawings. `in` is the hollow it holds.
const SHAPES = {
	jar: { line: "M12 9V38a5 5 0 0 0 5 5H31a5 5 0 0 0 5-5V9M10 5H38", in: [13.4, 10, 21.2, 31.6, 4] },
	tank: { line: "M4 14V40a3 3 0 0 0 3 3H41a3 3 0 0 0 3-3V14M4 20H7.500M4 28H7.500M4 36H7.500", in: [5.4, 14, 37.2, 27.6, 2] },
	glass: { line: "M11 6L14 40a3 3 0 0 0 3 3H31a3 3 0 0 0 3-3L37 6", in: [12.6, 8, 22.8, 33.6, 4] },
};
const SIZE = 132, css = `.bs-vessel{display:grid;justify-items:center;gap:2px;width:${SIZE}px;text-align:center}
.bs-vessel>div{position:relative;width:${SIZE}px;height:${SIZE}px;cursor:default}
.bs-vessel svg{position:absolute;inset:0}
.bs-vessel .bs-dots{inset:auto}
.bs-vessel span{font-weight:550}
.bs-vessel small{font-size:13px;color:var(--bs-quiet)}`;

/** @param {Element} host
 * @param {{ label: string, value?: number, max?: number, words?: (value: number) => string, shape?: "jar" | "tank" | "glass", ask?: boolean }} options
 * @returns {{ set(value: number, ask?: boolean): void, destroy(): void }} */
export function mountVessel(host, { label, value = 0, max = 1, words = (v) => `${Math.round((v / max) * 100)}%`, shape = "jar", ask = false }) {
	if (!(shape in SHAPES)) throw new RangeError(`No shape "${shape}". There are ${Object.keys(SHAPES).join(", ")}`);
	const s = scope(host, "vessel", css), { el } = s, { line, in: hollow } = SHAPES[shape], k = SIZE / 48, [left, top, wide, high, r] = hollow.map((v) => v * k);
	el.innerHTML = `<div role="meter" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${Number(max)}"><svg width="${SIZE}" height="${SIZE}" viewBox="0 0 48 48" aria-hidden="true"><path d="${line}" fill="none" stroke="var(--bs-ink)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" opacity=".86"/></svg></div><span>${esc(label)}</span><small></small>`;
	const box = el.firstElementChild, said = el.lastElementChild, dots = new Dots(s, box), tank = new Tank(-0.12, { n: 25, wide, high, jet: 9, narrow: 0.14, empty: 0.6 }), volume = new Volume((x, y) => [x, high - y]);
	const taper = shape === "glass" ? `polygon(0 0,100% 0,${f(100 - 9)}% 100%,9% 100%)` : `inset(0 round 0 0 ${f(r)}px ${f(r)}px)`;
	Object.assign(dots.canvas.style, { left: `${f(left)}px`, top: `${f(top)}px`, width: `${f(wide)}px`, height: `${f(high)}px`, clipPath: taper });
	const wake = s.clock((dt) => { const moving = tank.step(dt); return dots.step(dt, tank.fillDots(volume, wide)) || moving; });
	s.on(box, "pointerdown", (e) => { const b = dots.canvas.getBoundingClientRect(); dots.press(e.clientX - b.left, e.clientY - b.top, 0.9); wake(); });
	const set = (next, needs = ask) => {
		const share = clamp(next / max, 0, 1), was = value;
		value = next; ask = needs; dots.tone = ask ? "ask" : "yours";
		if (share <= 0) tank.drain(0.5); else if (next > was || tank.level < 0) tank.fill(share, 0.5); else { tank.level = share; tank.age = 9; }
		box.setAttribute("aria-valuenow", next); box.setAttribute("aria-valuetext", `${words(next)}${ask ? ", needs you" : ""}`); said.textContent = words(next); wake();
	};
	set(value, ask);
	return { set, destroy: s.end };
}
