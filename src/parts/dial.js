import { clamp } from "./feel.js";

/** Makes an element a slider to a screen reader and to the keys. `read()` gives the value and `set(value)` changes it.
 * The function it returns says a value aloud. */
export function dial(s, el, { label, max, page = Math.max(1, Math.round(max / 10)) }, read, set) {
	el.tabIndex = 0;
	for (const [k, v] of Object.entries({ role: "slider", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": max })) el.setAttribute(k, v);
	s.on(el, "keydown", (e) => {
		const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: page, PageDown: -page, Home: -1e9, End: 1e9 }[e.key];
		if (by) { e.preventDefault(); set(clamp(read() + by * (max > 20 && Math.abs(by) === 1 && e.shiftKey ? page : 1), 0, max)); }
	});
	return (value, words) => { el.setAttribute("aria-valuenow", value); el.setAttribute("aria-valuetext", words); };
}
