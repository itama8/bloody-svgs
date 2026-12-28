import { css as base } from "../tokens.js";
import { sleep, wake } from "./motion.js";

/** Text made safe to put in markup. Every label goes through this, since labels are often what somebody typed. */
export const esc = (text) => String(text ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Adds CSS to a page or a shadow root by script. A page may refuse a `<style>` and still allow this, as Pi Roam's does. */
export function sheet(at, css) {
	const made = new ((at.ownerDocument ?? at).defaultView.CSSStyleSheet)();
	made.replaceSync(css); at.adoptedStyleSheets.push(made);
}
/** Gives each element the style its `data-css` names. Markup of ours never has `style="…"`, for the same reason. */
export function dress(root) {
	for (const el of [root, ...root.querySelectorAll("[data-css]")]) if (el.dataset?.css) el.style.cssText = el.dataset.css;
	return root;
}
const given = new WeakMap();
/** Gives a page, or a shadow root, one copy of a component's CSS. */
export function style(host, name, css) {
	const root = host.getRootNode(), at = root instanceof ShadowRoot ? root : host.ownerDocument;
	if (!given.has(at)) given.set(at, new Set());
	const had = given.get(at);
	for (const [key, text] of [["base", base], [name, css]]) {
		if (!text || had.has(key)) continue;
		had.add(key);
		sheet(at, text);
	}
}

/** Everything a component starts, so that ending it leaves nothing behind.
 * `scope.el` is the component's own element, put into `host`. */
export function scope(host, name, css, tag = "div") {
	if (!(host instanceof Element)) throw new TypeError(`${name}: needs an element to live in`);
	style(host, name, css);
	const el = document.createElement(tag), ends = new AbortController(), { signal } = ends, timers = new Set();
	el.className = `bs bs-${name}`;
	host.append(el);
	const watch = (Kind, target, run, options) => { const it = new Kind(run, options); it.observe(target); signal.addEventListener("abort", () => it.disconnect()); };
	return {
		el, signal,
		on: (target, type, run, options) => target.addEventListener(type, run, { ...options, signal }),
		/** Runs now and whenever `target` changes size. */
		resize: (target, run) => watch(ResizeObserver, target, run),
		/** Says whether `target` is on screen, so what never rests can rest when nobody sees it. */
		seen: (target, run) => watch(IntersectionObserver, target, (all) => run(all.at(-1).isIntersecting)),
		after(ms, run) { const id = setTimeout(() => { timers.delete(id); run(); }, ms); timers.add(id); return id; },
		/** A function that puts `frame` on the clock. `frame(dt)` stays there for as long as it returns true. */
		clock(frame) { signal.addEventListener("abort", () => sleep(frame)); return () => { if (!signal.aborted) wake(frame); }; },
		end() { ends.abort(); for (const id of timers) clearTimeout(id); el.remove(); },
	};
}
