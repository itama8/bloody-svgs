export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        drawing: string;
        label: string;
        size: string;
        coming: string;
        quiet: string;
        onPress: string;
    };
    handle: {
        play: string;
    };
    example: string;
};
/** @param {Element} host
 * @param {{ drawing: string, label: string, size?: number, coming?: boolean, quiet?: boolean, onPress?: () => void }} options
 * @returns {{ play(): void, destroy(): void }} */
export declare function mountTile(host: Element, { drawing: name, label, size, coming, quiet, onPress }: {
    drawing: string;
    label: string;
    size?: number;
    coming?: boolean;
    quiet?: boolean;
    onPress?: () => void;
}): {
    play(): void;
    destroy(): void;
};
