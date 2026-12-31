import { loadKeyboard as load, mountKeyboard as mount } from "./keyboard.js";
export { about, suggestionHeight } from "./keyboard.js";
/** Like the stage this waits, since it fetches its artwork first. `host` needs a height: the keyboard sits at its foot.
 * @param {Element} host
 * @param {Partial<Parameters<typeof mount>[1]>} [options] */
export declare const mountKeyboard: (host: Element, options?: Partial<Parameters<typeof mount>[1]>) => Promise<{
    open(focus?: boolean): void;
    close(): void;
    setHaptic(ms: number): void;
    finishWord(): void;
    refreshWords(): void;
    heightFor(width: number): number;
    destroy(): void;
}>;
/** Fetches a keyboard before it is asked for, so that it is there at once. Takes the options you will mount it with.
 * @param {Partial<Parameters<typeof load>[0]>} [options] */
export declare const loadKeyboard: (options?: Partial<Parameters<typeof load>[0]>) => Promise<void>;
