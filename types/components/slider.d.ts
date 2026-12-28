export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        label: string;
        value: string;
        max: string;
        words: string;
        onChange: string;
    };
    handle: {
        set: string;
    };
    example: string;
};
/** @param {Element} host
 * @param {{ label: string, value?: number, max?: number, words?: (value: number) => string, onChange?: (value: number) => void }} options
 * @returns {{ set(value: number): void, destroy(): void }} */
export declare function mountSlider(host: Element, { label, value, max, words, onChange }: {
    label: string;
    value?: number;
    max?: number;
    words?: (value: number) => string;
    onChange?: (value: number) => void;
}): {
    set(value: number): void;
    destroy(): void;
};
