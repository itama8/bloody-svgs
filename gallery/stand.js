// What stands share. A stand is `gallery/stands/<file of the control>.js`: `export default (at) => …` puts the control in `at`.
// `export const wide = true` gives it two columns. A control with no stand shows its own `example`.
import * as bs from "../src/index.js";

export const add = (to, className = "") => { const el = document.createElement("div"); el.className = className; to.append(el); return el; };
/** A piece of canvas to put things on. */
export const ground = (to, height) => { const el = add(to, "ground"); el.style.cssText = `position:relative;height:${height}px`; return el; };
/** A row of icons that do things: `{ icon: [label, run] }`. */
export const acts = (to, all) => bs.mountTools(add(to), { label: "Try", value: Object.entries(all).map(([icon, [label]]) => ({ id: icon, label, icon })), onPick: (id) => all[id][1]() });
/** The same row, for the states of one thing: `{ state: [icon, label] }`. The one it is in lies in liquid. */
export function states(to, all, onPick) {
	const row = (on) => Object.entries(all).map(([id, [icon, label]]) => ({ id, label, icon, on: id === on })), tools = bs.mountTools(add(to), { label: "State", value: row(Object.keys(all)[0]), onPick(id) { tools.set(row(id)); onPick(id); } });
}
export const FOUR = { working: ["drop", "Working"], ask: ["chat", "Needs you"], stopped: ["stop", "Stopped"], done: ["tasks", "Done"] };

const AsyncFunction = (async () => {}).constructor;
/** Runs the example a control gives, in a page where every name it doesn't bring is something harmless. */
export async function example(at, code, mount) {
	// It can be called, and is an empty list to one that wants a list.
	const nothing = new Proxy(() => {}, { get: (_, key) => (key in Array.prototype ? (typeof [][key] === "function" ? [][key].bind([]) : [][key]) : typeof key === "symbol" ? undefined : String(key)) });
	const names = new Proxy({ ...bs, ...mount, host: at, board: at }, { has: (own, key) => key in own || !(key in globalThis), get: (own, key) => (key === Symbol.unscopables ? undefined : key in own ? own[key] : nothing) });
	await new AsyncFunction("names", `with(names){${code.replace(/^\s*import .*$/gm, "")}\n}`)(names);
}
