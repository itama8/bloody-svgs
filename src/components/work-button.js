import { clamp } from "../parts/feel.js";
import { esc, scope } from "../parts/host.js";
import { Dots, Volume } from "../parts/liquid.js";
import { Tank } from "../parts/shapes.js";
import { part, twice, wordsIn } from "../parts/words.js";

export const about = {
	use: "Starting work that takes a while, when you know how far along it is. The button is its own progress.",
	avoid: "Work with no measure. Use a Mark. Work done in under half a second needs nothing.",
	liquid: "How much is done. It churns while working, freezes grey when stopped, drains when cancelled and is calm when done.",
	options: {
		words: "{ ready, working, stopped, done }. Say what a press does: Reading. Press to stop.",
		cancel: "The word on the small button that drains it. Cancel, if left out.",
		onChange: '(state) => void. A person started ("working"), stopped ("stopped") or cancelled ("ready") it.',
		onOpen: "() => void, for a press when it is done. Without it, a press starts again.",
	},
	handle: { set: "({ state?, progress?, words? }). Progress runs from 0 to 1, and 1 makes it done." },
	example: 'const work = mountWorkButton(host, { words: { ready: "Read the files", working: "Reading. Press to stop", stopped: "Stopped. Press to carry on", done: "Read" }, onChange: run });\nwork.set({ progress: 0.4 })',
};
const css = `.bs-work-button{width:100%}
.bs.bs-work-button>button{position:relative;display:block;width:100%;height:52px;border-radius:18px;background:var(--bs-well);font-weight:550;overflow:hidden}
.bs-work-button>button>div{display:grid;place-items:center}
.bs-work-button>button[data-state=stopped]{--bs-yours-edge:var(--bs-still-edge)}
.bs.bs-work-button>button+button{width:auto;height:auto;margin-top:10px;background:none;border-radius:4px;color:var(--bs-quiet);font-size:14px;font-weight:400;text-decoration:underline;text-underline-offset:3px}
.bs-work-button>button[hidden]{visibility:hidden}`;

/** @param {Element} host
 * @param {{ words: Record<"ready" | "working" | "stopped" | "done", string>, cancel?: string, onChange?: (state: "ready" | "working" | "stopped") => void, onOpen?: () => void }} options
 * @returns {{ set(next: "ready" | "working" | "stopped" | "done" | { state?: "ready" | "working" | "stopped" | "done", progress?: number, words?: Partial<Record<"ready" | "working" | "stopped" | "done", string>> }): void, readonly state: string, destroy(): void }} */
export function mountWorkButton(host, { words, cancel = "Cancel", onChange = () => {}, onOpen }) {
	const s = scope(host, "work-button", css);
	s.el.innerHTML = `<button type="button">${twice("<span></span>")}</button><button type="button" hidden>${esc(cancel)}</button>`;
	const [go, stop] = s.el.children, [dry, wet] = go.children, tank = new Tank(-0.12, { n: 61, high: 52, jet: 40, narrow: 0.05, empty: 0.7 }), dots = new Dots(s, go), volume = new Volume((x, y) => [x, 52 - y]);
	let state = "ready", progress = 0;
	/** Fills from the bottom, a little ahead at the start so there is something to see. */
	const level = () => (state === "done" ? 1.3 : 0.2 + 0.8 * progress);
	const tell = () => {
		const text = words[state] ?? state;
		go.dataset.state = state; go.setAttribute("aria-label", text); dry.textContent = wet.textContent = text; stop.hidden = state === "ready" || state === "done";
		// Stopped is the turmoil held still. Done is calm.
		dots.words = wordsIn(wet, 2); dots.flow = state === "working" ? 0.4 : 0; dots.frozen = state === "stopped"; dots.tone = state === "stopped" ? "still" : "yours";
		tank.waves = state === "working" ? 0.035 : 0;
		if (state === "working" || state === "done") tank.level = level();
		wake();
	};
	const wake = s.clock((dt) => {
		const w = go.clientWidth;
		tank.wide = w;
		const moving = state === "stopped" ? false : tank.step(dt), busy = dots.step(dt, tank.fillDots(volume, w)) || moving;
		part(dry, wet, tank.path(-1, w + 1));
		return busy;
	});
	const begin = (from) => { tank.wide = go.clientWidth; dots.frozen = false; tank.fill(level(), clamp(from, 0.04, 0.96)); };
	const change = (to, from = 0.5) => {
		if (to === state) return;
		const was = state;
		state = to;
		if (to === "working") { if (was !== "stopped") progress = 0; begin(from); }
		if (to === "ready") { progress = 0; dots.frozen = false; dots.stir(0.7); tank.drain(0.5); }
		if (to === "done") { progress = 1; if (was !== "working") begin(from); }
		tell();
	};
	s.on(go, "click", (e) => {
		const b = go.getBoundingClientRect(), x = e.detail ? e.clientX - b.left : b.width / 2;
		if (state === "done" && onOpen) return onOpen();
		change(state === "working" ? "stopped" : "working", x / b.width); dots.press(x, 30, 0.5); onChange(state);
	});
	s.on(stop, "click", () => { change("ready"); go.focus({ preventScroll: true, focusVisible: false }); onChange(state); });
	s.resize(go, tell);
	tell();
	return {
		set(next) {
			if (typeof next === "string") next = { state: next };
			if (next.words) words = { ...words, ...next.words };
			if (next.state) change(next.state);
			if (next.progress !== undefined && state !== "ready") { progress = clamp(next.progress, 0, 1); if (progress === 1 && state === "working") return change("done"); }
			tell();
		},
		get state() { return state; },
		destroy: s.end,
	};
}
