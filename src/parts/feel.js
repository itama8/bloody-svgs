/** How everything responds. One set of numbers for the whole page, so no control has a feel of its own. */
export const feel = { speed: 1.28, chaos: 0.55, bounce: 0.1, runny: 0.3 };
/** The feel at the start. `setFeel()` goes back to it. */
export const FEEL = { pace: 60, chaos: 55, give: 1 };
let now = { ...FEEL };
/** Tunes the feel. `pace` is how fast (0 to 100), `chaos` how wild inside (0 to 100), `give` how firm outside (0 rigid to 4 loose).
 * @param {{ pace?: number, chaos?: number, give?: number }} [next] */
export function setFeel(next = FEEL) {
	now = { ...now, ...next };
	feel.speed = 2 ** ((now.pace - 50) / (now.pace < 50 ? 18 : 28));
	feel.chaos = now.chaos / 100;
	feel.runny = now.give * 0.3; feel.bounce = now.give * 0.1;
	return { ...now };
}
setFeel();
/** True for a person who asked for less movement. Everything then goes straight to where it is going. */
export const calm = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)") ?? { matches: false };
/** Keeps a value between two others. */
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/** A number as SVG and CSS want it. */
export const f = (v) => v.toFixed(2);
