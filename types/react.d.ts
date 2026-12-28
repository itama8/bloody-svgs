/** Any control, in React: `<Bloody mount={mountSwitch} label="Snap" value={on} onChange={setOn} />`.
 * `value` and `state` are followed as they change, and callbacks are always the latest. Anything else mounts it afresh, so
 * give a new `key` to change it. `handle` gets what the mount function answered.
 * @template O
 * @param {O & { mount: (host: Element, options: O) => { destroy(): void }, handle?: { current: any }, className?: string, style?: object }} props */
export declare function Bloody<O>(props: O & {
    mount: (host: Element, options: O) => {
        destroy(): void;
    };
    handle?: {
        current: any;
    };
    className?: string;
    style?: object;
}): any;
