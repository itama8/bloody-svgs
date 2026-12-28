export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        items: string;
        value: string;
        label: string;
        onChange: string;
    };
    handle: {
        set: string;
        badge: string;
    };
    example: string;
};
/** @param {Element} host
 * @param {{ items: { id: string, label: string, icon?: string, badge?: boolean }[], value?: string, label?: string, onChange?: (id: string) => void }} options
 * @returns {{ set(id: string): void, badge(id: string, on: boolean): void, destroy(): void }} */
export declare function mountNav(host: Element, { items, value, label, onChange }: {
    items: {
        id: string;
        label: string;
        icon?: string;
        badge?: boolean;
    }[];
    value?: string;
    label?: string;
    onChange?: (id: string) => void;
}): {
    set(id: string): void;
    badge(id: string, on: boolean): void;
    destroy(): void;
};
