export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        label: string;
        items: string;
        onPick: string;
    };
    handle: {};
    example: string;
};
/** @param {Element} host
 * @param {{ label: string, items: { id: string, label: string, icon: string }[], onPick?: (id: string, at: { x: number, y: number }) => void }} options
 * @returns {{ destroy(): void }} */
export declare function mountSpotMenu(host: Element, { label, items, onPick }: {
    label: string;
    items: {
        id: string;
        label: string;
        icon: string;
    }[];
    onPick?: (id: string, at: {
        x: number;
        y: number;
    }) => void;
}): {
    destroy(): void;
};
