export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        d: string;
        box: string;
        label: string;
        value: string;
        max: string;
        stops: string;
        rider: string;
        under: string;
        words: string;
        onChange: string;
    };
    handle: {
        set: string;
    };
    example: string;
};
/** @param {Element} host
 * @param {{ d: string, box: [number, number], label: string, value?: number, max?: number, stops?: number[], rider?: string, under?: string, words?: (value: number) => string, onChange?: (value: number) => void }} options
 * @returns {{ set(value: number): void, destroy(): void }} */
export declare function mountPath(host: Element, { d, box: [wide, high], label, value, max, stops, rider, under, words, onChange }: {
    d: string;
    box: [number, number];
    label: string;
    value?: number;
    max?: number;
    stops?: number[];
    rider?: string;
    under?: string;
    words?: (value: number) => string;
    onChange?: (value: number) => void;
}): {
    set(value: number): void;
    destroy(): void;
};
