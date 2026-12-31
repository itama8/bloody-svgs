// The liquid at the top of the gallery. It takes the shape of any icon, so a new icon in src/icons.js needs nothing here.
import { icons } from "../src/icons.js";
import { calm, clamp, Dots, hand, layers, ROOM, scope } from "../src/parts/index.js";

const MANY = 1000, GRID = 240, css = ".bs-pool{position:relative;height:100%;overflow:clip;touch-action:pan-y;cursor:pointer}.bs-pool.is-drawing{touch-action:none;cursor:crosshair}";
const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), known = new Map();
pen.canvas.width = pen.canvas.height = GRID;
/** Which places in an icon are ink. A short icon gets a fatter line, so each one holds about as much liquid. */
async function read(name) {
	if (known.has(name)) return known.get(name);
	let mask, size;
	for (const wide of [1.8, 2.3, 2.9, 3.6]) {
		const img = new Image(); img.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${GRID}" height="${GRID}" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`)}`;
		await img.decode(); pen.clearRect(0, 0, GRID, GRID); pen.drawImage(img, 0, 0, GRID, GRID);
		mask = pen.getImageData(0, 0, GRID, GRID).data; size = 0;
		for (let i = 3; i < mask.length; i += 4) if (mask[i] > 127) size++;
		if (size > GRID * GRID * 0.19) break;
	}
	const it = { size: size / GRID ** 2, has: (x, y) => x >= 0 && y >= 0 && x < 1 && y < 1 && mask[(Math.floor(y * GRID) * GRID + Math.floor(x * GRID)) * 4 + 3] > 127 };
	known.set(name, it); return it;
}
/** Points spread evenly, `gap` apart, over the places in a box where `has` is true. */
function spread(left, top, wide, high, gap, has) {
	const out = [];
	for (let y = gap / 2, odd = 0; y < high; y += gap * 0.866, odd ^= 1) for (let x = (gap / 2) * (1 + odd); x < wide; x += gap) if (has(x / wide, y / high)) out.push([left + x, top + y]);
	return out;
}
/** Puts `list` in order by columns, so that liquid and places can be matched left to left and top to top. */
function columns(list, at) {
	const by = list.map((_, i) => i).sort((a, b) => at(a)[0] - at(b)[0]), n = Math.ceil(Math.sqrt(list.length)), out = [];
	for (let i = 0; i < by.length; i += n) out.push(...by.slice(i, i + n).sort((a, b) => at(a)[1] - at(b)[1]));
	return out;
}

export function mountPool(host, start) {
	const s = scope(host, "pool", css), { el } = s, dots = new Dots(s, el);
	let places = [], floor = [], wait = [], top = 0, tall = 1, age = 9, now = start, wasFrozen = false, line, asked = 0;
	const wide = () => el.clientWidth, high = () => el.clientHeight;
	/** What an icon does once it has its shape. Any other only takes the shape. */
	const acts = {
		bin: (i, [x], t) => (t > 1.1 + (1 - wait[i]) * 0.3 ? [x, high() + 90] : undefined),
		send: (i, [x], t) => (t > 1 + (1 - wait[i]) * 0.25 && t < 1.7 ? [x, -90] : t >= 1.7 && t < 2.15 ? floor[i] : undefined),
		fit: (i, _, t) => (t > 1.1 ? [((0.5 + i * 0.7548776662) % 1) * wide(), ((0.5 + i * 0.569840291) % 1) * high()] : undefined),
	};
	const volume = {
		count: 0, extra: [], t: 0,
		place(i) {
			if (line) return along(i);
			const p = places[i], t = calm.matches ? 99 : age;
			// It sinks, runs along the floor, and rises from the bottom up.
			const at = t < 0.3 + wait[i] * 0.4 ? floor[i] : (acts[now]?.(i, p, t) ?? p);
			return [at[0], at[1], layers(clamp(1 - (at[1] - top) / tall, 0, 1), at[0], volume.t)];
		},
		from: (i) => (line ? along(i) : [floor[i][0], high() + 20]),
	};
	/** A place along the line a finger drew. */
	function along(i) {
		const far = ((0.5 + i * 0.7548776662) % 1) * line.long, side = ((0.5 + i * 0.569840291) % 1) - 0.5;
		let a = 0, b = line.at.length - 1;
		while (b - a > 1) { const c = (a + b) >> 1; if (line.at[c][2] <= far) a = c; else b = c; }
		const [x, y, l] = line.at[a], [x2, y2, l2] = line.at[b], k = l2 > l ? (far - l) / (l2 - l) : 0, d = Math.hypot(x2 - x, y2 - y) || 1, w = Math.min(28, (MANY * ROOM) / (line.long + 1)) * side;
		return [x + (x2 - x) * k - ((y2 - y) / d) * w, y + (y2 - y) * k + ((x2 - x) / d) * w, layers(0.5 - side, far, volume.t)];
	}
	const wake = s.clock((dt) => {
		age += dt;
		if (now === "stop" && age > 1.4 && !dots.frozen) { dots.tone = "still"; dots.frozen = true; }
		if (now === "stop" && calm.matches && !dots.frozen) { dots.tone = "still"; dots.step(dt, volume); dots.frozen = true; }
		return dots.step(dt, volume) || (!calm.matches && !line && !dots.frozen && age < 3);
	});
	/** Lays the liquid out in the shape of an icon. */
	const shape = (mask) => {
		tall = Math.min(high() - 104, wide() - 48, 400); top = (high() - tall) / 2 + 18;
		const gap = clamp(Math.sqrt((mask.size * tall * tall) / MANY / 0.866), 3.8, 6.4), left = (wide() - tall) / 2, made = spread(left, top, tall, tall, gap, mask.has);
		dots.gap = gap;
		// Each dot goes to a place on its own side, so the body moves as one.
		const have = Math.min(dots.n, made.length), mine = columns(Array.from({ length: have }), (i) => [dots.x[i], dots.y[i]]), theirs = columns(made, (i) => made[i]);
		for (let i = have; i < made.length; i++) mine.splice(Math.floor(((i * 0.618034) % 1) * mine.length), 0, i);
		places = []; mine.forEach((i, k) => { places[i] = made[theirs[k]]; });
		const run = Math.min(wide() - 24, tall * 1.5), deep = Math.ceil((made.length * gap) / run);
		floor = []; wait = [];
		mine.forEach((i, k) => { floor[i] = [wide() / 2 - run / 2 + (Math.floor(k / deep) * gap * run) / Math.max(run, (made.length / deep) * gap), high() - 5 - (k % deep) * gap * 0.866]; wait[i] = clamp(1 - (places[i][1] - top) / tall, 0, 1); });
		volume.count = made.length;
	};
	const pour = async (name) => {
		const mine = ++asked, mask = await read(name);
		if (mine !== asked) return;
		now = name; line = undefined; dots.frozen = false; dots.tone = "yours"; age = 0;
		el.classList.toggle("is-drawing", name === "draw");
		shape(mask); dots.stir(0.5); wake();
	};
	const at = (e) => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
	const splash = (x, y, how = 0.8) => { if (dots.frozen) return; dots.press(x, y, how); wake(); };
	s.on(el, "pointermove", (e) => { if (e.pointerType === "mouse" && !e.buttons) splash(...at(e), 0.16); });
	hand(el, {
		down(_, e) { const [x, y] = at(e); if (now === "draw") line = { long: 0, at: [[x, y, 0]] }; else splash(x, y); if (line) { volume.count = 0; dots.gap = 5; wake(); } },
		move(_, e) {
			const [x, y] = at(e);
			if (!line) return splash(x, y, 0.35);
			const [px, py, l] = line.at.at(-1), d = Math.hypot(x - px, y - py);
			if (d < 4) return;
			line.long = l + d; line.at.push([x, y, line.long]); volume.count = Math.min(MANY, (line.long * 28) / ROOM); wake();
		},
	}, s.signal);
	let size = "";
	s.resize(el, async () => { const next = `${wide()} ${high()}`; if (size && size !== next && !line) { const mask = await read(now); dots.frozen = false; shape(mask); age = Math.max(age, 0.8); wake(); } size = next; });
	const ready = pour(start);
	return { pour, splash, ready, box: () => el.getBoundingClientRect(), destroy: s.end };
}
