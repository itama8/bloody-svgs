export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        label: string;
        value: string;
        onChange: string;
    };
    handle: {
        set: string;
    };
    example: string;
};
/** @param {Element} host
 * @param {{ label: string, value?: boolean, onChange?: (on: boolean) => void }} options
 * @returns {{ set(on: boolean): void, destroy(): void }} */
export declare function mountSwitch(host: Element, { label, value, onChange }: {
    label: string;
    value?: boolean;
    onChange?: (on: boolean) => void;
}): {
    set(on: boolean): void;
    destroy(): void;
};
