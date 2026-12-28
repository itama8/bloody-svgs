import { css as ink } from "../drawings/motion.js";
import { clamp } from "../parts/feel.js";
import { follow } from "../parts/follow.js";
import { esc, scope, style } from "../parts/host.js";

export const about = {
	use: "A value that runs along something with a shape: a route, a timeline, a curve in a chart.",
	avoid: "A plain amount. That is a Slider.",
	liquid: "None. The part you have passed is written in your ink.",
	options: {
		d: "The path, as SVG path data.",
		box: "[wide, high] of the drawing the path is in.",
		label: "What is being set.",
		value: "Where it starts, from 0 to max.",
		max: "100, if left out.",
		stops: "Where each step lies along the path, from 0 to 1, when they are not evenly spread.",
		rider: "SVG drawn around 0,0. A ringed dot, if left out. Only artwork you trust.",
		under: "SVG drawn beneath the path. Only artwork you trust.",
		words: "(value) => string",
		onChange: "(value) => void",
	},
	handle: { set: "(value) moves there without calling onChange." },
	example: 'mountPath(host, { label: "Day", d: "M20 90C80 10 180 130 300 40", box: [320, 120], max: 6, words: (v) => days[v] })',
};
const css = `.bs-path svg{display:block;width:100%;overflow:visible}
.bs-path input{position:absolute;opacity:0;pointer-events:none;width:1px;height:1px}
.bs-path{position:relative}
.bs-path .rail,.bs-path .passed,.bs-path .grab{fill:none;stroke-linecap:round;stroke-linejoin:round}
.bs-path .rail{stroke:var(--bs-ink);stroke-width:1.6;opacity:.4}
.bs-path .passed{stroke:var(--bs-yours);stroke-width:2.4}
.bs-path .grab{stroke:transparent;stroke-width:44;cursor:pointer}
.bs-path .rider{cursor:grab}
.bs-path input:focus-visible+output+svg .halo,.bs-path input:focus-visible~svg .halo{stroke-opacity:1}
.bs-path output{display:block;color:var(--bs-quiet);font-size:14px}`;

/** @param {Element} host
 * @param {{ d: string, box: [number, number], label: string, value?: number, max?: number, stops?: number[], rider?: string, under?: string, words?: (value: number) => string, onChange?: (value: number) => void }} options
 * @returns {{ set(value: number): void, destroy(): void }} */
export function mountPath(host, { d, box: [wide, high], label, value = 0, max = 100, stops, rider, under = "", words = String, onChange = () => {} }) {
	const s = scope(host, "path", css), { el } = s;
	style(host, "drawings", ink);
	el.innerHTML = `<input type="range" min="0" max="${Number(max)}" step="1" aria-label="${esc(label)}"><svg class="bs-art" viewBox="0 0 ${Number(wide)} ${Number(high)}" aria-hidden="true">${under}<path class="rail" d="${esc(d)}"/><path class="passed"/><path class="grab" d="${esc(d)}"/><g class="rider"><circle class="halo" r="15" fill="none" stroke="var(--bs-yours)" stroke-width="2" stroke-opacity="0"/>${rider ?? '<circle r="16" fill="transparent"/><circle r="8" fill="var(--bs-paper)" stroke="var(--bs-yours)" stroke-width="2.4"/><circle r="3" fill="var(--bs-yours)"/>'}</g></svg><output></output>`;
	const input = el.querySelector("input"), out = el.querySelector("output");
	input.value = clamp(value, 0, max);
	let last = Number(input.value), quiet = false;
	const rides = follow({
		track: el.querySelector(".rail"), rider: el.querySelector(".rider"), progress: el.querySelector(".passed"), hit: [el.querySelector(".grab")], input, stops, valueText: words,
		onFrame: ({ value: now }) => { out.textContent = words(now); if (now !== last) { last = now; if (!quiet) onChange(now); } },
	});
	s.signal.addEventListener("abort", () => rides.destroy());
	return { set(v) { quiet = true; rides.set(clamp(v, 0, max)); last = Number(input.value); quiet = false; }, destroy: s.end };
}
