export { suggestionHeight } from "./board.js";
export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        layout: string;
        added: string;
        suggest: string;
        words: string;
        learned: string;
        emoji: string;
        input: string;
        launcher: string;
        haptic: string;
        onSend: string;
        onSize: string;
        files: string;
    };
    handle: {
        open: string;
        close: string;
        setHaptic: string;
        finishWord: string;
        refreshWords: string;
        heightFor: string;
    };
    example: string;
};
/** Fetches what a keyboard will need and gets its words ready, before anybody asks for it. Takes the options of mountKeyboard.
 * @param {{ layout?: "ios" | "gboard" | "samsung" | "swiftkey" | "sogou", added?: boolean, suggest?: boolean, words?: string[], files: string | URL | ((name: string) => string | URL | { text: string }) }} options
 * @returns {Promise<void>} */
export declare function loadKeyboard(options: {
    layout?: "ios" | "gboard" | "samsung" | "swiftkey" | "sogou";
    added?: boolean;
    suggest?: boolean;
    words?: string[];
    files: string | URL | ((name: string) => string | URL | {
        text: string;
    });
}): Promise<void>;
/** Like the stage this waits, since it fetches its artwork first. `host` needs a height: the keyboard sits at its foot.
 * @param {Element} host
 * @param {{ layout?: "ios" | "gboard" | "samsung" | "swiftkey" | "sogou", added?: boolean, suggest?: boolean, words?: string[], learned?: { load(): any, save(kept: any): void }, emoji?: { load(): any, save(kept: any): void }, input?: HTMLInputElement | HTMLTextAreaElement, launcher?: HTMLElement, haptic?: number, onSend?: (text: string) => void | Promise<void>, onSize?: (rect: DOMRect | null) => void, files: string | URL | ((name: string) => string | URL | { text: string }) }} options
 * @returns {Promise<{ open(focus?: boolean): void, close(): void, setHaptic(ms: number): void, finishWord(): void, refreshWords(): void, heightFor(width: number): number, destroy(): void }>} */
export declare function mountKeyboard(host: Element, { layout, added, suggest, words, learned, emoji, input, launcher, haptic, onSend, onSize, files }: {
    layout?: "ios" | "gboard" | "samsung" | "swiftkey" | "sogou";
    added?: boolean;
    suggest?: boolean;
    words?: string[];
    learned?: {
        load(): any;
        save(kept: any): void;
    };
    emoji?: {
        load(): any;
        save(kept: any): void;
    };
    input?: HTMLInputElement | HTMLTextAreaElement;
    launcher?: HTMLElement;
    haptic?: number;
    onSend?: (text: string) => void | Promise<void>;
    onSize?: (rect: DOMRect | null) => void;
    files: string | URL | ((name: string) => string | URL | {
        text: string;
    });
}): Promise<{
    open(focus?: boolean): void;
    close(): void;
    setHaptic(ms: number): void;
    finishWord(): void;
    refreshWords(): void;
    heightFor(width: number): number;
    destroy(): void;
}>;
