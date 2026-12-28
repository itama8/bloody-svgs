export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        value: string;
    };
    handle: {
        set: string;
        put: string;
    };
    example: string;
};
export type Other = {
    id: string;
    name: string;
    x: number;
    y: number;
    does?: string;
};
/** @typedef {{ id: string, name: string, x: number, y: number, does?: string }} Other */
/** @param {Element} host
 * @param {{ value?: Other[] }} [options]
 * @returns {{ set(value: Other[]): void, put(value: Other[]): void, destroy(): void }} */
export declare function mountCursors(host: Element, { value }?: {
    value?: Other[];
}): {
    set(value: Other[]): void;
    put(value: Other[]): void;
    destroy(): void;
};
