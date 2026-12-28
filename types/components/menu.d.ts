export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        label: string;
        icon: string;
        items: string;
        onPick: string;
    };
    handle: {
        open: string;
        close: string;
    };
    example: string;
};
/** @param {Element} host
 * @param {{ label: string, icon?: string, items: { id: string, label: string, icon?: string, key?: string }[], onPick?: (id: string) => void }} options
 * @returns {{ open(): void, close(): void, destroy(): void }} */
export declare function mountMenu(host: Element, { label, icon: sign, items, onPick }: {
    label: string;
    icon?: string;
    items: {
        id: string;
        label: string;
        icon?: string;
        key?: string;
    }[];
    onPick?: (id: string) => void;
}): {
    open(): void;
    close(): void;
    destroy(): void;
};
