import { calm, clamp, feel } from "./feel.js";

/** A value that has a speed, so it can be caught and sent elsewhere without a jump. */
export class Spring {
	constructor(x = 0, time = 0.42, bounce = 0.5) { Object.assign(this, { x, v: 0, to: x, time, bounce }); }
	/** Goes there at once. To move there, change `to`. */
	set(x) { this.x = this.to = x; this.v = 0; }
	step(dt) {
		if (calm.matches) { this.set(this.to); return false; }
		const w = (6.283 * feel.speed) / this.time;
		const damp = 2 * w * (1 - clamp(this.bounce * feel.bounce * 2, 0, 0.85));
		for (let left = dt; left > 0; left -= 1 / 240) {
			const h = Math.min(left, 1 / 240);
			this.v += (w * w * (this.to - this.x) - damp * this.v) * h;
			this.x += this.v * h;
		}
		if (Math.abs(this.to - this.x) < 0.002 && Math.abs(this.v) < 0.02) { this.set(this.to); return false; }
		return true;
	}
}
// One clock for the page. A part is drawn only while its function says it is busy.
const awake = new Set();
let clock = 0, last = 0;
function tick(now) {
	const dt = last ? clamp((now - last) / 1000, 0, 0.05) : 1 / 60;
	last = now;
	for (const part of [...awake]) if (!part(dt)) awake.delete(part);
	clock = awake.size ? requestAnimationFrame(tick) : 0;
}
/** Puts `part(dt)` on the page's one clock until it answers false. In a control use `scope.clock`, which also takes it off. */
export function wake(part) {
	awake.add(part);
	if (!clock) { last = 0; clock = requestAnimationFrame(tick); }
}
/** Takes a part off the clock. */
export function sleep(part) { awake.delete(part); }
