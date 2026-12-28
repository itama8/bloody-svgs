export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        state: string;
        label: string;
    };
    handle: {
        set: string;
    };
    example: string;
};
/** @param {Element} host
 * @param {{ state?: "working" | "ask" | "stopped" | "done", label?: string }} [options]
 * @returns {{ set(state: "working" | "ask" | "stopped" | "done"): void, destroy(): void }} */
export declare function mountMark(host: Element, { state, label }?: {
    state?: "working" | "ask" | "stopped" | "done";
    label?: string;
}): {
    set(state: "working" | "ask" | "stopped" | "done"): void;
    destroy(): void;
};
