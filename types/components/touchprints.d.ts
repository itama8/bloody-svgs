export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        size: string;
        linger: string;
        mouse: string;
        echo: string;
        ink: string;
    };
    handle: {
        touch: string;
        setEnabled: string;
        clear: string;
    };
    example: string;
};
export type TouchprintOptions = {
    /**
     * Box size in CSS pixels; the print fills about 79% of it.
     */
    size?: number;
    /**
     * Time after release before the print fades.
     */
    linger?: number;
    /**
     * Show a print for mouse presses.
     */
    mouse?: boolean;
    /**
     * Radiate a copy of the print on contact.
     */
    echo?: boolean;
    /**
     * Start with prints on. Use the controller's setEnabled() to change it.
     */
    enabled?: boolean;
    /**
     * Print colour. Also settable with --touchprint-ink.
     */
    ink?: string;
};
/**
 * @typedef {Object} TouchprintOptions
 * @property {number} [size=60] Box size in CSS pixels; the print fills about 79% of it.
 * @property {number} [linger=320] Time after release before the print fades.
 * @property {boolean} [mouse=true] Show a print for mouse presses.
 * @property {boolean} [echo=true] Radiate a copy of the print on contact.
 * @property {boolean} [enabled=true] Start with prints on. Use the controller's setEnabled() to change it.
 * @property {string} [ink] Print colour. Also settable with --touchprint-ink.
 */
/** Mount one fixed overlay that marks contact points on `host`.
 * The layer passes pointer events through, so the host's controls still work.
 * @param {Element} [host]
 * @param {TouchprintOptions} [options]
 */
export declare function mountTouchprints(host?: Element, options?: TouchprintOptions): {
    layer: HTMLDivElement;
    touch: (x: number, y: number, { hold }?: {
        hold?: number;
    }) => {
        key: any;
        spot: HTMLDivElement;
        started: number;
        released: boolean;
        timer: any;
    };
    clear: () => void;
    destroy: () => void;
    setEnabled: (value: boolean) => void;
    readonly enabled: boolean;
};
