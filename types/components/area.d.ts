export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        label: string;
        words: string;
        state: string;
        actions: string;
        onPick: string;
    };
    handle: {
        set: string;
        fit: string;
    };
    example: string;
};
export type AreaState = "draft" | "live" | "old" | "working" | "ask" | "stopped" | "done";
export type AreaLook = {
    state?: AreaState;
    label?: string;
    words?: string;
    actions?: {
        id: string;
        label: string;
    }[];
};
/** @typedef {"draft" | "live" | "old" | "working" | "ask" | "stopped" | "done"} AreaState */
/** @typedef {{ state?: AreaState, label?: string, words?: string, actions?: { id: string, label: string }[] }} AreaLook */
/** @param {Element} host
 * @param {AreaLook & { onPick?: (id: string) => void }} [options]
 * @returns {{ set(next: AreaState | AreaLook): void, fit(): void, destroy(): void }} */
export declare function mountArea(host: Element, { state, label, words, actions, onPick }?: AreaLook & {
    onPick?: (id: string) => void;
}): {
    set(next: AreaState | AreaLook): void;
    fit(): void;
    destroy(): void;
};
