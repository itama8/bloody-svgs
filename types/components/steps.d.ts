export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        steps: string;
        label: string;
    };
    handle: {
        set: string;
    };
    example: string;
};
/** @param {Element} host
 * @param {{ steps: { id: string, label: string }[], label?: string }} options
 * @returns {{ set(id: string, state: "wait" | "now" | "stopped" | "done" | "ask", note?: string): void, destroy(): void }} */
export declare function mountSteps(host: Element, { steps, label }: {
    steps: {
        id: string;
        label: string;
    }[];
    label?: string;
}): {
    set(id: string, state: "wait" | "now" | "stopped" | "done" | "ask", note?: string): void;
    destroy(): void;
};
