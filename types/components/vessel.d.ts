export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        label: string;
        value: string;
        max: string;
        words: string;
        shape: string;
        ask: string;
    };
    handle: {
        set: string;
    };
    example: string;
};
/** @param {Element} host
 * @param {{ label: string, value?: number, max?: number, words?: (value: number) => string, shape?: "jar" | "tank" | "glass", ask?: boolean }} options
 * @returns {{ set(value: number, ask?: boolean): void, destroy(): void }} */
export declare function mountVessel(host: Element, { label, value, max, words, shape, ask }: {
    label: string;
    value?: number;
    max?: number;
    words?: (value: number) => string;
    shape?: "jar" | "tank" | "glass";
    ask?: boolean;
}): {
    set(value: number, ask?: boolean): void;
    destroy(): void;
};
