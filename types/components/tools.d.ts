export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        value: string;
        label: string;
        onPick: string;
    };
    handle: {
        set: string;
    };
    example: string;
};
export type Tool = {
    id: string;
    label: string;
    icon?: string;
    on?: boolean;
    off?: boolean;
};
/** @typedef {{ id: string, label: string, icon?: string, on?: boolean, off?: boolean }} Tool */
/** @param {Element} host
 * @param {{ value: Tool[], label?: string, onPick?: (id: string) => void }} options
 * @returns {{ set(items: Tool[]): void, destroy(): void }} */
export declare function mountTools(host: Element, { value, label, onPick }: {
    value: Tool[];
    label?: string;
    onPick?: (id: string) => void;
}): {
    set(items: Tool[]): void;
    destroy(): void;
};
