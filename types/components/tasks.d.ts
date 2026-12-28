export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        value: string;
        label: string;
        empty: string;
        onGo: string;
        onLater: string;
        onDone: string;
    };
    handle: {
        set: string;
        asks: string;
    };
    example: string;
};
export type Task = {
    id: string;
    label: string;
    note?: string;
    state: "ask" | "working" | "stopped" | "later" | "done";
};
/** @typedef {{ id: string, label: string, note?: string, state: "ask" | "working" | "stopped" | "later" | "done" }} Task */
/** @param {Element} host
 * @param {{ value?: Task[], label?: string, empty?: string, onGo?: (id: string) => void, onLater?: (id: string) => void, onDone?: (id: string) => void }} [options]
 * @returns {{ set(value: Task[]): void, readonly asks: number, destroy(): void }} */
export declare function mountTasks(host: Element, { value, label, empty, onGo, onLater, onDone }?: {
    value?: Task[];
    label?: string;
    empty?: string;
    onGo?: (id: string) => void;
    onLater?: (id: string) => void;
    onDone?: (id: string) => void;
}): {
    set(value: Task[]): void;
    readonly asks: number;
    destroy(): void;
};
