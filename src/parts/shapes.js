import { calm, clamp, feel, f } from "./feel.js";
import { DOT, ROOM } from "./liquid.js";
import { Spring } from "./motion.js";

/** The two round ends and the neck of a drop lying along a line, as a volume. Gives half its width at `x`. */
export function lobes(x, long, r0, r1, neck) {
	const a = Math.sqrt(Math.max(0, r0 * r0 - x * x)), b = Math.sqrt(Math.max(0, r1 * r1 - (x - long) ** 2));
	return Math.max(a, b, x > 0 && x < long ? neck : 0);
}

/** A drop lying along a line: round ends of radius `a` and `b`, thin in the middle when pulled long. */
export function dropPath(from, to, a, b, mid, put) {
	const p = (x, y) => put(x, y).map(f).join(",");
	const l = from + a, r = to - b, m = (l + r) / 2, k = (r - l) * 0.24;
	return `M${p(l, -a)}C${p(l + k, -a)} ${p(m - k, -mid)} ${p(m, -mid)}C${p(m + k, -mid)} ${p(r - k, -b)} ${p(r, -b)}${bow(r, b, 1)}C${p(r - k, b)} ${p(m + k, mid)} ${p(m, mid)}C${p(m - k, mid)} ${p(l + k, a)} ${p(l, a)}${bow(l, a, -1)}Z`;
	function bow(x, r, way) {
		const k = 0.5523 * r;
		return `C${p(x + way * k, -way * r)} ${p(x + way * r, -way * k)} ${p(x + way * r, 0)}C${p(x + way * r, way * k)} ${p(x + way * k, way * r)} ${p(x, way * r)}`;
	}
}
/** The drop that marks a place. The end in front runs ahead and the other follows. */
export class Drop {
	constructor() { this.a = new Spring(0); this.b = new Spring(0); this.press = new Spring(0, 0.25, 1); }
	put(a, b) { this.a.set(a); this.b.set(b); }
	go(a, b) {
		const right = a + b > this.a.to + this.b.to;
		const lag = 0.2 + 0.26 * feel.runny;
		if (a !== this.a.to || b !== this.b.to) { this.a.time = right ? lag : 0.2; this.b.time = right ? 0.2 : lag; }
		this.a.to = a; this.b.to = b;
	}
	step(dt) { return [this.a.step(dt), this.b.step(dt), this.press.step(dt)].some(Boolean); }
	/** How hard it is moving, from 0 to 1. */
	get rush() { return clamp(Math.abs(this.a.v + this.b.v) / 2200, 0, 1); }
	path(half, rest, put) {
		const inset = this.press.x * 3;
		const a = this.a.x + inset, b = Math.max(this.b.x - inset, a + half * 0.7);
		const thin = clamp(rest / (b - a), 0.2, 1);
		const r = Math.min((half - inset) * thin ** 0.3, (b - a) / 2);
		return dropPath(a, b, r, r, r * Math.min(1, thin ** 0.8), put);
	}
}

/** A smooth line through points, given as `[x, y]`. */
export function through(points) {
	let d = `L${points[0].map(f)}`;
	for (let i = 1; i < points.length - 1; i++) { const [x, y] = points[i], [u, w] = points[i + 1]; d += `Q${f(x)},${f(y)} ${f((x + u) / 2)},${f((y + w) / 2)}`; }
	return `${d}L${points.at(-1).map(f)}`;
}
/** Liquid lying along a floor, which swells up under one place. To move it sinks, runs along the floor and rises again. */
export class Swell {
	/** A higher `crisp` gives squarer shoulders. */
	constructor(crisp = 6) { this.crisp = crisp; this.n = 110; this.h = new Float32Array(this.n); this.v = new Float32Array(this.n); this.c = new Spring(0, 0.34, 0.3); this.half = 20; this.long = 100; this.held = false; this.up = 1; }
	/** `long` is the floor's length. */
	size(long) { this.long = long; }
	shape(x, still) {
		const gap = clamp(Math.abs(this.c.to - this.c.x) / (this.half * 2.2), 0, 1), run = still ? 0 : this.held ? 0.12 : gap;
		// It trails behind as it runs, and its shoulders soften.
		const by = x - this.c.x, behind = by * this.c.v < 0, reach = this.half * (1 + run * (behind ? 0.95 : 0.25));
		const high = this.up * (1 - 0.62 * run), slope = high / (1 + Math.abs(by / reach) ** (this.crisp + (3.5 - this.crisp) * run));
		// Next to an end wall it leans on the wall, and leaves no sliver of a gap.
		const room = by > 0 ? this.long - this.c.x : this.c.x, wall = clamp((this.half * 1.35 - room) / (this.half * 0.15), 0, 1) * (1 - run);
		return slope + (high - slope) * wall;
	}
	put(at, half) { this.half = half; this.c.set(at); this.h.forEach((_, i) => { this.h[i] = this.shape((i / (this.n - 1)) * this.long, true); this.v[i] = 0; }); }
	go(at, half) { this.half = half; this.c.to = at; }
	/** Pushes the surface at a point. */
	poke(at, by) { for (let i = 0; i < this.n; i++) this.v[i] += by * Math.exp(-((((i / (this.n - 1)) * this.long - at) / (this.half * 0.55)) ** 2)); }
	get rush() { return clamp(Math.abs(this.c.v) / 1100, 0, 1); }
	step(dt) {
		this.c.time = this.held ? 0.13 : 0.34;
		let busy = this.c.step(dt);
		if (calm.matches) { this.put(this.c.x, this.half); return false; }
		const to = this.h.map((_, i) => this.shape((i / (this.n - 1)) * this.long, false)), soft = 0.55 + 0.45 * Math.min(1, 1 / (0.4 + feel.runny * 2));
		for (let left = dt * feel.speed; left > 0; left -= 1 / 240) {
			const s = Math.min(left, 1 / 240), was = this.h.slice();
			for (let i = 0; i < this.n; i++) {
				const near = (was[Math.max(0, i - 1)] + was[Math.min(this.n - 1, i + 1)]) / 2 - was[i];
				this.v[i] += (1500 * soft * (to[i] - was[i]) + 5200 * near - 40 * soft * this.v[i]) * s;
				this.h[i] = Math.max(-0.02, this.h[i] + this.v[i] * s);
			}
		}
		// Its own pull keeps it a little off the shape asked for, so rest means still, not "arrived".
		for (let i = 1; i < this.n - 1 && !busy; i++) busy = Math.abs(this.v[i]) > 0.012 || Math.abs(1500 * soft * (to[i] - this.h[i]) + 5200 * ((this.h[i - 1] + this.h[i + 1]) / 2 - this.h[i])) > 3;
		return busy;
	}
	/** How much of it there is once it has come to rest, as heights added up. Its dots neither come nor go on the way. */
	get rest() { const { x, to } = this.c; this.c.x = to; let sum = 0; for (let i = 0; i < this.n; i++) sum += this.shape((i / (this.n - 1)) * this.long, true); this.c.x = x; return sum; }
	fill(volume, high) { return volume.set(this.long, this.n, (i) => this.h[i] * high, (this.rest * high * this.long) / this.n / ROOM); }
	/** `put(along, up)` says where a point is on the page. */
	path(put) {
		const points = Array.from(this.h, (h, i) => put((i / (this.n - 1)) * this.long, h));
		return `M${put(0, -0.1).map(f)}${through(points)}L${put(this.long, -0.1).map(f)}Z`;
	}
}
/** Liquid in a tank, as a row of heights from 0 to 1. It jets up from under a point, or drains away through one. */
export class Tank {
	constructor(level, { n = 25, wide = 72, high = 40, jet = 13, narrow = 0.13, empty = 0.5 } = {}) {
		Object.assign(this, { n, wide, high, jet, narrow, empty, level, age: 9, t: 0, from: 0.5, begun: 1, beads: [], waves: 0 });
		this.h = Array.from({ length: n }, () => level); this.v = this.h.map(() => 0);
	}
	/** Shoots up from under `from`, and comes to stand at `level`. */
	fill(level, from) {
		this.level = level; this.age = 0; this.from = from;
		this.h.forEach((_, i) => (this.v[i] += this.jet * Math.exp(-(((i / (this.n - 1) - from) / this.narrow) ** 2))));
		// Always the same few drops, thrown to either side.
		const k = Math.sqrt(this.high / 40);
		this.beads = [[-34, 172, 2.6], [22, 205, 2], [48, 150, 2.9], [-14, 226, 1.6], [74, 176, 1.9]].map(([vx, vy, r]) => ({ x: from * this.wide, y: this.high - 4, vx: vx * (from > 0.5 ? -1 : 1) * k, vy: -vy * k, r }));
	}
	drain(from) { this.begun = clamp(this.h.reduce((a, b) => a + b, 0) / this.n, 0, 1); this.level = -0.12; this.age = 0; this.from = from; this.waves = 0; }
	step(dt) {
		const last = this.n - 1, out = this.level < 0;
		if (calm.matches) { this.h.fill(this.level); this.v.fill(0); this.beads = []; return false; }
		dt *= feel.speed;
		this.age += dt; this.t += dt;
		let busy = this.age < this.empty + 0.25 || this.waves > 0;
		for (let left = dt; left > 0; left -= 1 / 240) {
			const s = Math.min(left, 1 / 240), was = [...this.h];
			for (let i = 0; i <= last; i++) {
				const away = Math.abs(i / last - this.from);
				let to, pull, drag;
				if (out) {
					// Fast at first and slower as it empties, with a dip over the hole.
					const gone = clamp(this.age / this.empty, 0, 1);
					to = (this.begun + 0.12) * (1 - gone) ** 1.7 - 0.12 - 0.5 * this.begun * Math.sin(Math.PI * gone) * Math.exp(-((away / (this.narrow * 1.5)) ** 2)); pull = 900; drag = 46;
				} else {
					const here = this.age > away * 0.2;
					to = here ? this.level + this.waves * (Math.sin(i * 0.33 - this.t * 7) + 0.6 * Math.sin(i * 0.21 + this.t * 4.6)) : was[i]; pull = here ? 210 : 0; drag = 17;
				}
				const near = (was[Math.max(0, i - 1)] + was[Math.min(last, i + 1)]) / 2 - was[i];
				this.v[i] += (pull * (to - was[i]) + 900 * near - drag * this.v[i]) * s;
				this.h[i] += this.v[i] * s;
				if (Math.abs(to - this.h[i]) > 0.01 || Math.abs(this.v[i]) > 0.05) busy = true;
			}
		}
		for (const b of this.beads) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 900 * dt; }
		this.beads = this.beads.filter((b) => b.y < this.high + 8);
		return busy || this.beads.length > 0;
	}
	/** The surface, `lift` higher and `ahead` columns along, from `x0` to `x1`. */
	path(x0, x1, lift = 0, ahead = 0) {
		const last = this.n - 1, H = this.high;
		return `M${f(x0)},${H + 4}${through(this.h.map((_, i) => [x0 + ((x1 - x0) * i) / last, H - H * (this.h[clamp(i + ahead, 0, last)] + lift)]))}L${f(x1)},${H + 4}Z`;
	}
	/** `x0` to `x1` is the width it stands in. The thrown drops are a few dots each. */
	fillDots(volume, wide) {
		volume.extra = this.beads.flatMap((b) => Array.from({ length: Math.round(b.r * 1.7) }, (_, i) => { const far = Math.sqrt(i) * 3.4, a = i * 2.4 + b.y * 0.05; return [b.x + Math.cos(a) * far, b.y + Math.sin(a) * far, DOT * 0.95]; }));
		return volume.set(wide, this.n, (i) => clamp(this.h[i], 0, 1.04) * this.high);
	}
}

/** The edge of a liquid, at `u` from 0 to 1 along it. It leans as it moves, and rings in exact waves that die where it lands. */
export function front(u, x, lean, e, t) {
	const bow = Math.sin(Math.PI * u);
	return Math.max(0, x - clamp(lean, -13, 13) * (1 - 2 * bow) + 2.6 * e * bow * (Math.sin(6.283 * u + t * 9) + Math.sin(6.283 * u * 1.5 - t * 13) * 0.5));
}
