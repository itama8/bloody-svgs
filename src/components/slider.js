import { clamp, feel, f } from "../parts/feel.js";
import { dial } from "../parts/dial.js";
import { hand } from "../parts/hand.js";
import { esc, scope } from "../parts/host.js";
import { Dots, Volume } from "../parts/liquid.js";
import { Spring } from "../parts/motion.js";
import { front } from "../parts/shapes.js";
import { part, twice, wordsIn } from "../parts/words.js";

export const about = {
	use: "An amount you set by eye, where near enough is fine.",
	avoid: "An exact number, which is typed. Few steps, which are a Knob.",
	liquid: "How much. Its edge follows your finger exactly.",
	options: {
		label: "What is being set.",
		value: "Where it starts, from 0 to max.",
		max: "100, if left out. The least is always 0, in whole steps.",
		words: "(value) => string. Say what a value means, such as Brisk, when a number says less.",
		onChange: "(value) => void, while it moves.",
	},
	handle: { set: "(value) moves there without calling onChange." },
	example: 'mountSlider(host, { label: "Detail", value: 40, words: (v) => (v < 50 ? "Rough" : "Fine"), onChange: setDetail })',
};
const css = `.bs-slider{position:relative;height:56px;border-radius:18px;background:var(--bs-well);overflow:hidden;cursor:ew-resize}
.bs-slider>div{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 18px}
.bs-slider b{font-weight:550;font-variant-numeric:tabular-nums}`;

/** @param {Element} host
 * @param {{ label: string, value?: number, max?: number, words?: (value: number) => string, onChange?: (value: number) => void }} options
 * @returns {{ set(value: number): void, destroy(): void }} */
export function mountSlider(host, { label, value = 0, max = 100, words = String, onChange = () => {} }) {
	const s = scope(host, "slider", css), { el } = s;
	el.classList.add("bs-hold"); el.innerHTML = twice(`<span>${esc(label)}</span><b></b>`);
	const [dry, wet] = el.children, dots = new Dots(s, el), volume = new Volume((y, x) => [x, y]), out = [...el.querySelectorAll("b")];
	const x = new Spring(value, 0.16, 0.2), rim = new Spring(value, 0.4, 0.8), over = new Spring(0, 0.4, 0.6);
	const wake = s.clock((dt) => {
		rim.time = 0.2 + 0.2 * feel.runny;
		const moving = [x, rim, over].map((it) => it.step(dt)).some(Boolean), w = el.clientWidth / max, high = el.clientHeight, edge = (k) => front(k / 28, x.x * w, (x.x - rim.x) * w * 0.5, dots.e, dots.t);
		dots.stir(clamp((Math.abs(x.v) * w) / 1800, 0, 0.7));
		const busy = dots.step(dt, volume.set(high, 29, edge)) || moving;
		part(dry, wet, `M0,0L${Array.from({ length: 29 }, (_, k) => `${f(edge(k))},${f((k / 28) * high)}`).join(" ")}L0,${high}Z`);
		el.style.transformOrigin = over.x > 0 ? "0 50%" : "100% 50%";
		el.style.transform = `scale(${f(1 + Math.abs(over.x) * 0.05)},${f(1 - Math.abs(over.x) * 0.1)})`;
		return busy;
	});
	const set = (v, tell = true) => {
		const next = Math.round(clamp(v, 0, max)), news = next !== value;
		value = next; x.to = rim.to = value;
		for (const o of out) o.textContent = words(value);
		say(value, words(value)); dots.words = wordsIn(wet); wake();
		if (news && tell) onChange(value);
	};
	const say = dial(s, el, { label, max }, () => value, set);
	const follow = (h) => { const b = el.getBoundingClientRect(), v = ((h.x - b.left) / b.width) * max, past = v - clamp(v, 0, max); set(v); over.to = Math.sign(past) * (1 - Math.exp(-Math.abs(past) / (max / 4))); };
	hand(el, { down(h) { const b = el.getBoundingClientRect(); dots.press(h.x - b.left, h.y - b.top); follow(h); }, move: follow, up() { over.to = 0; wake(); } }, s.signal);
	s.resize(el, () => { dots.words = wordsIn(wet); wake(); });
	set(value, false);
	return { set: (v) => set(v, false), destroy: s.end };
}
