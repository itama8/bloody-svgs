import { calm, clamp, feel } from "./feel.js";

/** Space between dots. DOT is how big one is, and ROOM the area each has. Big enough to jostle: that slight clunkiness is the character, so do not refine it away. */
export const GAP = 5, DOT = 2.15, ROOM = GAP * GAP * 0.866;
/** The shades between a liquid's three tones. Dots of one shade are drawn in one go, so a thousand dots cost a dozen fills. */
const STEPS = 12, swatch = globalThis.document?.createElement("canvas").getContext("2d");
function shades(canvas, tone) {
	const seen = [];
	for (const depth of ["deep", "mid", "light"]) {
		canvas.style.color = `var(--bs-${tone}-${depth})`;
		swatch.fillStyle = getComputedStyle(canvas).color;
		seen.push([1, 3, 5].map((i) => Number.parseInt(swatch.fillStyle.slice(i, i + 2), 16)));
	}
	return Array.from({ length: STEPS }, (_, i) => {
		const at = (i / (STEPS - 1)) * 2, k = Math.min(1, Math.floor(at)), a = seen[k], b = seen[k + 1];
		return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * (at - k))).join(" ")})`;
	});
}
const pools = new Set();
/** Reads the colours again and redraws. Call it after changing theme by hand. The system's own change is noticed. */
export function repaint() { for (const pool of pools) { pool.shades = undefined; pool.draw(); } }
globalThis.matchMedia?.("(prefers-color-scheme: dark)").addEventListener("change", repaint);

/** Three layers of shade, deep at the bottom and pale on top, with waves where they meet. `share` is how far up a dot lies. */
export function layers(share, along, t) {
	const q = share + 0.08 * Math.sin(along * 0.05 + t * 2.1) + 0.05 * Math.sin(along * 0.023 - t * 1.4), over = (at) => clamp((q - at) / 0.07, 0, 1);
	return 0.08 + 0.38 * over(0.36) + 0.46 * over(0.74);
}
/** Where each dot belongs in a volume, given as a row of heights. Dot `i` always owns the same share of the volume, so when the
    volume moves its dots travel with it, and the shares are spread so that any number of dots covers the volume evenly. */
export class Volume {
	/** `put(along, up)` says where a point is on the page. A dot is born where `from` says, or on the floor below its place. */
	constructor(put, from = undefined) { this.put = put; this.from = from; this.sum = new Float32Array(1); this.h = this.sum; this.long = 0; this.count = 0; this.t = 0; this.extra = []; }
	/** Gives the shape: `long` in length, with `height(k)` at each of `n` places along it. `count` fixes the number of dots. */
	set(long, n, height, count = undefined) {
		if (this.h.length !== n) { this.h = new Float32Array(n); this.sum = new Float32Array(n); }
		this.long = long;
		for (let k = 0; k < n; k++) { const v = height(k); this.h[k] = v > 2 ? v : 0; this.sum[k] = k ? this.sum[k - 1] + (this.h[k - 1] + this.h[k]) / 2 : 0; }
		this.count = this.area ? (count ?? this.area / ROOM) : 0;
		return this;
	}
	get area() { return (this.sum[this.sum.length - 1] * this.long) / (this.sum.length - 1); }
	place(i, floor) {
		const { sum, h } = this, last = sum.length - 1, m = ((0.5 + i * 0.7548776662) % 1) * sum[last];
		let a = 0, b = last;
		while (b - a > 1) { const c = (a + b) >> 1; if (sum[c] <= m) a = c; else b = c; }
		const k = clamp((m - sum[a]) / (sum[b] - sum[a] || 1), 0, 1), high = h[a] + (h[b] - h[a]) * k;
		const along = ((a + k) / last) * this.long, share = (0.5 + i * 0.569840291) % 1, at = this.put(along, floor ? 0 : 1.5 + share * Math.max(0, high - 3), high);
		at[2] = layers(share, along, this.t);
		return at;
	}
}

/** A liquid made of dots. */
export class Dots {
	/** The dots are drawn on a canvas put into `box`, just before `before`. `scope` ends them with their component.
	 * `words` are the places with text on them, as `[x, y, half width, half height]`. There the dots draw closer and deepen, so it can be read. */
	constructor(scope, box, before = box.firstChild) {
		Object.assign(this, { tone: "yours", e: 0, flow: 0, t: 7, frozen: false, n: 0, gap: GAP, words: [], rest: false, volume: undefined });
		this.grow(256);
		this.canvas = document.createElement("canvas");
		this.canvas.className = "bs-dots";
		this.canvas.setAttribute("aria-hidden", "true");
		box.insertBefore(this.canvas, before);
		this.pen = this.canvas.getContext("2d");
		scope.resize(this.canvas, () => this.draw());
		pools.add(this); scope.signal.addEventListener("abort", () => pools.delete(this));
	}
	grow(room) {
		for (const k of ["x", "y", "vx", "vy", "r", "lit", "shade", "tx", "ty", "tvx", "tvy", "ax", "ay"]) { const was = this[k]; this[k] = new Float32Array(room); if (was) this[k].set(was); }
		this.next = new Int32Array(room); this.room = room;
	}
	/** Stirs it up, by 0 to 1. */
	stir(e) { this.e = Math.min(1, Math.max(this.e, e)); }
	/** Pushes the dots away from a point. */
	press(x, y, e = 0.3) {
		this.stir(e);
		for (let i = 0; i < this.n; i++) { const dx = this.x[i] - x, dy = this.y[i] - y, far = Math.hypot(dx, dy) + 1, kick = 520 * e * Math.exp(-far / 26); this.vx[i] += (dx / far) * kick; this.vy[i] += (dy / far) * kick; }
	}
	/** Moves on by `dt` seconds toward `volume`, and draws. True while there is more to do. */
	step(dt, volume = this.volume) {
		this.volume = volume;
		if (this.frozen) { this.draw(); return false; }
		if (calm.matches) { this.e = 0; this.aim(true); for (let k = 0; k < 40; k++) this.push(1 / 120); this.draw(); return false; }
		dt *= feel.speed;
		this.e = this.flow + (this.e - this.flow) * Math.exp(-dt / (this.e < this.flow ? 0.3 : 0.62));
		if (this.e < 0.01 && !this.flow) this.e = 0;
		this.t += dt * (0.25 + this.e);
		this.aim(false, dt);
		const parts = Math.ceil(dt * 120);
		let fast = 0;
		for (let k = 0; k < parts; k++) fast = this.push(dt / parts);
		this.draw();
		return this.e > 0 || fast > 9 || !parts;
	}
	/** Finds every dot's place, and brings dots in or lets them go as the volume changes. */
	aim(now, dt = 0) {
		const { volume } = this, had = this.want ?? 0;
		volume.t = this.t;
		const want = Math.max(0, Math.round(volume.count));
		if (want > this.room) this.grow(want * 2);
		for (let i = this.n; i < want; i++) { const [x, y] = volume.from && !now ? volume.from(i) : volume.place(i, !now); this.x[i] = x; this.y[i] = y; this.vx[i] = this.vy[i] = 0; this.r[i] = 0; }
		this.n = Math.max(this.n, want); this.want = want;
		for (let i = 0; i < want; i++) { const [x, y, shade = 0.4] = volume.place(i);
			// A dot keeps up with its place instead of chasing it. A place that jumps is not followed at a jump's speed.
			const fresh = i >= had || now || !dt, top = 1100;
			this.tvx[i] = fresh ? 0 : clamp((x - this.tx[i]) / dt, -top, top); this.tvy[i] = fresh ? 0 : clamp((y - this.ty[i]) / dt, -top, top);
			this.tx[i] = x; this.ty[i] = y; this.shade[i] = shade; if (now) { this.x[i] = x; this.y[i] = y; } }
		while (this.n > want && this.r[this.n - 1] < 0.15) this.n--;
	}
	/** One small step: each dot is steered to its place, carried by the stir, and pushed off its neighbours. Gives the fastest speed, squared. */
	push(h) {
		const { x, y, vx, vy, ax, ay, tx, ty, tvx, tvy, r, lit, n, next, volume, gap } = this;
		this.crowd();
		const wild = feel.chaos, flow = 3600 * this.e * (0.25 + wild), t = this.t, ease = 1 - Math.exp(-h * 20), still = this.e === 0;
		let fast = 0;
		for (let i = 0; i < n; i++) {
			const odd = (i * 0.618034) % 1;
			let fx, fy;
			if (volume.force) [fx, fy] = volume.force(i, this);
			else if (i < this.want) {
				// No two dots answer quite alike. That is the chaos.
				const k = 850 * (1 + wild * 1.3 * (odd - 0.5)), c = 1.5 * Math.sqrt(k);
				fx = k * (tx[i] - x[i]) - c * (vx[i] - tvx[i]); fy = k * (ty[i] - y[i]) - c * (vy[i] - tvy[i]);
			} else { fx = -6 * vx[i]; fy = -6 * vy[i]; }
			if (!still) {
				const u = x[i] * 0.075, v = y[i] * 0.095;
				fx += flow * (Math.sin(v * 1.7 + t * 4.1) + 0.7 * Math.sin(u + v * 2.3 - t * 6.3)); fy += flow * 0.8 * (Math.cos(u * 1.4 - t * 4.7) + 0.7 * Math.sin(u * 2.1 + v + t * 5.6));
			}
			vx[i] += (fx + ax[i]) * h; vy[i] += (fy + ay[i]) * h;
			x[i] += vx[i] * h; y[i] += vy[i] * h;
			const speed = vx[i] * vx[i] + vy[i] * vy[i];
			let press = 0;
			for (const [wx, wy, ww, wh] of this.words) press = Math.max(press, 1 - Math.hypot(Math.max(0, Math.abs(x[i] - wx) - ww + 4), Math.max(0, Math.abs(y[i] - wy) - wh + 4)) / 17);
			const size = i < this.want ? (DOT + press * press * 1.15) * Math.min(1.1, gap / GAP) : 0, light = (volume.light ? volume.light(x[i], y[i]) : this.shade[i]) * (1 - 0.85 * press) + Math.min(0.45, Math.sqrt(speed) / 520) * (1 - 0.6 * press);
			if (Math.abs(size - r[i]) > 0.05) fast = Math.max(fast, 10);
			r[i] += (size - r[i]) * ease; lit[i] += (Math.min(1, light) - lit[i]) * ease;
			fast = Math.max(fast, speed);
		}
		return fast;
	}
	/** Sorts dots into cells one gap wide, so each looks only at the few around it. */
	crowd() {
		const { x, y, vx, vy, ax, ay, n, next, r } = this, gap = this.gap * 1.04, wide = Math.ceil(this.canvas.clientWidth / gap) + 5, high = Math.ceil(this.canvas.clientHeight / gap) + 5;
		if (this.cells?.length !== wide * high) this.cells = new Int32Array(wide * high);
		const cells = this.cells.fill(-1);
		for (let i = 0; i < n; i++) {
			ax[i] = ay[i] = 0;
			const cx = clamp(Math.floor(x[i] / gap) + 2, 1, wide - 2), cy = clamp(Math.floor(y[i] / gap) + 2, 1, high - 2);
			for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) for (let j = cells[(cy + b) * wide + cx + a]; j >= 0; j = next[j]) {
				const dx = x[i] - x[j], dy = y[i] - y[j], d2 = dx * dx + dy * dy;
				if (d2 >= gap * gap) continue;
				const d = Math.sqrt(d2) + 0.01, by = (4200 * (gap - d)) / d, rub = 5, px = by * dx - rub * (vx[i] - vx[j]), py = by * dy - rub * (vy[i] - vy[j]);
				ax[i] += px; ay[i] += py; ax[j] -= px; ay[j] -= py;
			}
			const cell = cy * wide + cx; next[i] = cells[cell]; cells[cell] = i;
		}
	}
	draw() {
		const cw = this.canvas.clientWidth, ch = this.canvas.clientHeight, dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(cw * dpr), h = Math.round(ch * dpr);
		if (!w || !h) return;
		if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
		const { pen, x, y, r, lit } = this, paths = Array.from({ length: STEPS }, () => new Path2D());
		const add = (path, x, y, r) => { path.moveTo(x + r, y); path.arc(x, y, r, 0, 6.2832); };
		for (let i = 0; i < this.n; i++) if (r[i] > 0.15) add(paths[Math.round(clamp(lit[i], 0, 1) * (STEPS - 1))], x[i], y[i], r[i]);
		for (const [x, y, r] of this.volume?.extra ?? []) add(paths[7], x, y, r);
		pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, w, h); pen.setTransform(dpr, 0, 0, dpr, 0, 0);
		if (!this.shades || this.painted !== this.tone) { this.shades = shades(this.canvas, this.tone); this.painted = this.tone; }
		// Deep shades last, so they close up behind words.
		for (let i = STEPS - 1; i >= 0; i--) { pen.fillStyle = this.shades[i]; pen.fill(paths[i]); }
	}
}
