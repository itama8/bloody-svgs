// Puts a Blood stage on the page. index.js says where its simulation is, and whole.js has it inside.
// All it does is pass on what the hand does and show what comes back.
import { scope } from "../parts/host.js";

export const about = {
	use: "An object to pick up, turn, throw or pour: a part of a machine, a sample, something to understand by handling it.",
	avoid: "Controls. An object is what the page is about, not how you work the page.",
	liquid: "Real fluid, simulated in Blood. Things float, hang or sink in it by weight.",
	options: {
		scene: "An object or a scene, as data. blood/README.md has the format, and src/stage/objects has examples.",
		label: "What it is, for a screen reader.",
		onChoose: "({ label }) => void, when something is chosen.",
		wasm: "Where feel.wasm is, if your bundler moved it, or its bytes.",
	},
	handle: {},
	example: 'import { mountStage } from "bloody-svgs/stage";\nawait mountStage(host, { label: "Buoys in a tank", scene: pool })',
};
let kit;
/** Unlike the others this waits, since it fetches the Blood kit first. A scene it can't use is refused with the reason.
 * @param {Element} host
 * @param {{ scene: object | string, label?: string, onChoose?: (chosen: { label: string }) => void, wasm: string | URL | Uint8Array }} options
 * @returns {Promise<{ destroy(): void }>} */
export async function mountStage(host, { scene, label = "", onChoose = () => {}, wasm }) {
	kit ??= (wasm instanceof Uint8Array ? Promise.resolve(new Response(wasm)) : fetch(wasm)).then(async (got) => { if (!got.ok) throw new Error(`Could not fetch the Blood kit (${got.status})`); return load(await got.arrayBuffer()); }).catch((error) => { kit = undefined; throw error; });
	const blood = await kit, json = typeof scene === "string" ? scene : JSON.stringify(scene), problem = blood.check(json);
	if (problem) throw new Error(`Stage: ${problem}`);
	const s = scope(host, "stage", ".bs-stage svg{display:block;width:100%;height:auto;touch-action:none}.bs-stage svg:focus:not(:focus-visible){outline:none}.bs-stage svg:focus-visible{outline-offset:-3px}");
	s.el.innerHTML = '<svg viewBox="0 0 1200 675" tabindex="0" role="application"></svg>';
	const svg = s.el.firstElementChild;
	svg.setAttribute("aria-label", label);
	const stop = show(svg, blood.open(json), onChoose);
	return { destroy() { stop(); s.end(); } };
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const KEYS = { ArrowLeft: 2, ArrowRight: 3, ArrowUp: 4, ArrowDown: 5, " ": 6, Enter: 6, Escape: 7 };
const CURSORS = ["default", "grab", "grab", "pointer", "pointer"];

export async function load(bytes) {
	const { instance } = await WebAssembly.instantiate(bytes, {});
	const wasm = instance.exports;
	wasm.__wasm_call_ctors?.();
	let room = 1 << 19;
	let at = wasm.blood_alloc(room, 16) >>> 0;

	/** What `write(at, room)` writes, as text. */
	function read(write) {
		for (;;) {
			if (at === 0) throw new Error("Blood ran out of memory");
			const length = write(at, room) >>> 0;
			if (length <= room) return decoder.decode(new Uint8Array(wasm.memory.buffer, at, length));
			wasm.blood_free(at, room);
			room = length * 2;
			at = wasm.blood_alloc(room, 16) >>> 0;
		}
	}
	function give(text, use) {
		const bytes = encoder.encode(text);
		const from = wasm.blood_alloc(bytes.length + 1, 16) >>> 0;
		if (from === 0) throw new Error("Blood ran out of memory");
		new Uint8Array(wasm.memory.buffer, from, bytes.length).set(bytes);
		try {
			return use(from, bytes.length);
		} finally {
			wasm.blood_free(from, bytes.length + 1);
		}
	}
	return {
		/** Why a scene is refused, or "" when it is fine. */
		check: (json) => give(json, (p, n) => read((out, size) => wasm.feel_check(p, n, out, size))),
		open(json) {
			const stage = give(json, (p, n) => wasm.feel_open(p, n));
			if (stage === 0n) return undefined;
			return {
				hand: (kind, x, y) => wasm.feel_hand(stage, kind, x, y),
				key: (kind) => wasm.feel_key(stage, kind) === 1,
				tick: (dt, calm) => wasm.feel_tick(stage, dt, calm ? 1 : 0) === 1,
				draw: () => read((out, size) => wasm.feel_draw(stage, out, size)),
				say: () => JSON.parse(read((out, size) => wasm.feel_say(stage, out, size))),
				close: () => wasm.feel_close(stage),
			};
		},
	};
}

/** Makes `live` match `next`, touching only what differs. */
function patch(live, next) {
	for (const { name, value } of next.attributes) if (live.getAttribute(name) !== value) live.setAttribute(name, value);
	if (next.children.length === 0 && live.children.length === 0) {
		if (live.textContent !== next.textContent) live.textContent = next.textContent;
		return;
	}
	const wanted = [...next.children];
	for (let i = 0; i < wanted.length; i++) {
		const old = live.children[i];
		if (old === undefined) live.append(wanted[i]);
		else if (old.tagName !== wanted[i].tagName || old.attributes.length !== wanted[i].attributes.length) old.replaceWith(wanted[i]);
		else patch(old, wanted[i]);
	}
	while (live.children.length > wanted.length) live.lastElementChild.remove();
}

/** Shows `stage` in `svg` until the returned function is called. `chosen` hears what is chosen. */
export function show(svg, stage, chosen = () => {}) {
	const ends = new AbortController();
	const on = (target, name, run, options) => target.addEventListener(name, run, { signal: ends.signal, ...options });
	const calm = matchMedia("(prefers-reduced-motion: reduce)");
	const draft = document.createElement("template");
	let pointer;
	let queued = 0;
	let last = 0;
	let seen = true;
	let said = "";

	const place = (event) => {
		const box = svg.getBoundingClientRect();
		return [((event.clientX - box.left) / box.width) * 1200, ((event.clientY - box.top) / box.height) * 675];
	};
	function draw() {
		draft.innerHTML = stage.draw();
		patch(svg, draft.content.firstElementChild);
		const now = stage.say();
		const text = JSON.stringify(now);
		if (text !== said) {
			said = text;
			chosen(now);
		}
	}
	function wake() {
		if (queued !== 0 || !seen || ends.signal.aborted) return;
		last = 0;
		queued = requestAnimationFrame(tick);
	}
	function tick(now) {
		const busy = stage.tick(last === 0 ? 1 / 60 : (now - last) / 1000, calm.matches);
		last = now;
		draw();
		queued = busy && seen ? requestAnimationFrame(tick) : 0;
	}
	on(svg, "pointerdown", (event) => {
		if (pointer !== undefined || event.button !== 0) return;
		pointer = event.pointerId;
		svg.setPointerCapture(pointer);
		svg.focus({ preventScroll: true, focusVisible: false });
		svg.style.cursor = stage.hand(1, ...place(event)) === 0 ? "default" : "grabbing";
		wake();
	});
	on(svg, "pointermove", (event) => {
		if (pointer !== undefined && event.pointerId !== pointer) return;
		// Every place the hand has been, so a fast stroke is not a straight one.
		for (const one of event.getCoalescedEvents?.() ?? []) stage.hand(2, ...place(one));
		const what = stage.hand(2, ...place(event));
		if (pointer === undefined) svg.style.cursor = CURSORS[what];
		wake();
	});
	const finish = (kind) => (event) => {
		if (event.pointerId !== pointer) return;
		pointer = undefined;
		stage.hand(kind, 0, 0);
		if (event.pointerType !== "mouse") stage.hand(5, 0, 0);
		svg.style.cursor = "default";
		wake();
	};
	on(svg, "pointerup", finish(3));
	on(svg, "pointercancel", finish(4));
	on(svg, "lostpointercapture", finish(4));
	on(svg, "pointerleave", () => {
		stage.hand(5, 0, 0);
		wake();
	});
	// A finger on a thing moves the thing. A finger beside it scrolls the page.
	on(
		svg,
		"touchstart",
		(event) => {
			if (stage.hand(0, ...place(event.touches[0])) !== 0) event.preventDefault();
		},
		{ passive: false },
	);
	on(svg, "keydown", (event) => {
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		const kind = event.key === "Tab" ? (event.shiftKey ? 1 : 0) : KEYS[event.key];
		if (kind === undefined) return;
		if (stage.key(kind)) event.preventDefault();
		wake();
	});
	const watch = new IntersectionObserver(([entry]) => {
		seen = entry.isIntersecting;
		wake();
	});
	watch.observe(svg);
	draw();
	wake();
	return () => {
		ends.abort();
		watch.disconnect();
		cancelAnimationFrame(queued);
		stage.close();
	};
}
