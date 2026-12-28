import { createElement, useEffect, useRef } from "react";

/** Any control, in React: `<Bloody mount={mountSwitch} label="Snap" value={on} onChange={setOn} />`.
 * `value` and `state` are followed as they change, and callbacks are always the latest. Anything else mounts it afresh, so
 * give a new `key` to change it. `handle` gets what the mount function answered.
 * @template O
 * @param {O & { mount: (host: Element, options: O) => { destroy(): void }, handle?: { current: any }, className?: string, style?: object }} props */
export function Bloody(props) {
	const { mount, handle, className, style, ...options } = /** @type {any} */ (props);
	const host = useRef(null), live = useRef(null), latest = useRef(options);
	latest.current = options;
	useEffect(() => {
		const calls = Object.fromEntries(Object.entries(latest.current).filter(([, v]) => typeof v === "function").map(([k]) => [k, (...a) => latest.current[k]?.(...a)]));
		live.current = mount(host.current, { ...latest.current, ...calls });
		if (handle) handle.current = live.current;
		return () => { live.current.destroy(); live.current = null; if (handle) handle.current = null; };
	}, [mount]);
	const { value, state } = options, first = useRef(true);
	useEffect(() => {
		if (first.current) { first.current = false; return; }
		if (value !== undefined) live.current?.set?.(value);
		else if (state !== undefined) live.current?.set?.(state);
	}, [value, state]);
	return createElement("div", { ref: host, className, style });
}
