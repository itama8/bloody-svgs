export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        scene: string;
        label: string;
        onChoose: string;
        wasm: string;
    };
    handle: {};
    example: string;
};
/** Unlike the others this waits, since it fetches the Blood kit first. A scene it can't use is refused with the reason.
 * @param {Element} host
 * @param {{ scene: object | string, label?: string, onChoose?: (chosen: { label: string }) => void, wasm: string | URL | Uint8Array }} options
 * @returns {Promise<{ destroy(): void }>} */
export declare function mountStage(host: Element, { scene, label, onChoose, wasm }: {
    scene: object | string;
    label?: string;
    onChoose?: (chosen: {
        label: string;
    }) => void;
    wasm: string | URL | Uint8Array;
}): Promise<{
    destroy(): void;
}>;
export declare function load(bytes: any): Promise<{
    /** Why a scene is refused, or "" when it is fine. */
    check: (json: any) => any;
    open(json: any): {
        hand: (kind: any, x: any, y: any) => any;
        key: (kind: any) => boolean;
        tick: (dt: any, calm: any) => boolean;
        draw: () => string;
        say: () => any;
        close: () => any;
    };
}>;
/** Shows `stage` in `svg` until the returned function is called. `chosen` hears what is chosen. */
export declare function show(svg: any, stage: any, chosen?: () => void): () => void;
