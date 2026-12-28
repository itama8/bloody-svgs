export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        words: string;
        cancel: string;
        onChange: string;
        onOpen: string;
    };
    handle: {
        set: string;
    };
    example: string;
};
/** @param {Element} host
 * @param {{ words: Record<"ready" | "working" | "stopped" | "done", string>, cancel?: string, onChange?: (state: "ready" | "working" | "stopped") => void, onOpen?: () => void }} options
 * @returns {{ set(next: "ready" | "working" | "stopped" | "done" | { state?: "ready" | "working" | "stopped" | "done", progress?: number, words?: Partial<Record<"ready" | "working" | "stopped" | "done", string>> }): void, readonly state: string, destroy(): void }} */
export declare function mountWorkButton(host: Element, { words, cancel, onChange, onOpen }: {
    words: Record<"ready" | "working" | "stopped" | "done", string>;
    cancel?: string;
    onChange?: (state: "ready" | "working" | "stopped") => void;
    onOpen?: () => void;
}): {
    set(next: "ready" | "working" | "stopped" | "done" | {
        state?: "ready" | "working" | "stopped" | "done";
        progress?: number;
        words?: Partial<Record<"ready" | "working" | "stopped" | "done", string>>;
    }): void;
    readonly state: string;
    destroy(): void;
};
