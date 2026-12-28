import { clamp } from "./feel.js";
import { Dots, ROOM, Volume } from "./liquid.js";
import { Spring } from "./motion.js";
import { Drop, lobes } from "./shapes.js";

/** A bead of liquid that lies at one place on a line, and runs along it to the next. It says what is happening there:
 * working churns, ask is gold, stopped is frozen where it was, and here just lies there. */
export class Bead {
	/** It lies in `box`, on a line `across` from its left, or from its top with `level`. Set `wake` to the control's clock. */
	constructor(scope, box, { r = 9, across = 20, level = false } = {}) {
		Object.assign(this, { r, half: r, across, level, seen: true, doing: "here", x: undefined, wake: () => {} });
		this.drop = new Drop(); this.size = new Spring(0, 0.3, 0.7); this.dots = new Dots(scope, box, null);
		const { drop } = this;
		this.volume = new Volume((along, up, high = 0) => (this.level ? [drop.a.x + along, this.across + high / 2 - up] : [this.across + up - high / 2, drop.a.x + along]));
		scope.seen(box, (now) => { this.seen = now; this.is(this.doing); this.wake(); });
	}
	/** Goes to a place, or away without one. `half` is half its length there, when it lies under something long. */
	to(x, half = this.r) {
		this.size.to = x === undefined ? 0 : 1; this.x = x; this.is(this.doing);
		if (x === undefined) return;
		this.half = Math.max(half, this.r);
		this.size.x < 0.1 ? this.drop.put(x - this.half, x + this.half) : this.drop.go(x - this.half, x + this.half);
	}
	/** Is there at once, for when the page moved and not the bead. */
	put(x, half = this.r) { this.x = x; this.half = Math.max(half, this.r); if (x !== undefined) this.drop.put(x - this.half, x + this.half); }
	/** Says what is happening: here, working, ask or stopped. */
	is(doing) {
		const { dots } = this;
		this.doing = doing; dots.tone = { ask: "ask", stopped: "still" }[doing] ?? "yours"; dots.flow = doing === "working" && this.seen && this.x !== undefined ? 0.22 : 0; dots.frozen = false;
	}
	step(dt) {
		const { drop, size, dots, r, half } = this, travels = [drop.step(dt), size.step(dt)].some(Boolean), long = Math.max(0, drop.b.x - drop.a.x);
		const now = r * clamp(size.x, 0, 1.1) * Math.min(1, (2 * half) / Math.max(2 * half, long)) ** 0.3, neck = now * (long > 2 * half + 1 ? 0.5 : 1);
		// It stops where it was sent, so if it was on the way it gets there first.
		if (this.doing === "stopped" && !travels) dots.frozen = true;
		return dots.step(dt, this.volume.set(long, 24, (k) => (now < 1 ? 0 : 2 * lobes((k / 23) * long - now, long - 2 * now, now, now, neck)), ((Math.PI * r * r * 1.2 + 4 * r * (half - r)) / ROOM) * clamp(size.x, 0, 1))) || travels;
	}
}
