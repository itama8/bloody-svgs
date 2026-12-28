/** Height of the suggestion row, for hosts that reserve space for the keyboard. */
export declare const suggestionHeight = 42;
/** The keys, the row above them and the field, in a shadow root on `host`. `mountKeyboard` in index.js is the way in.
 * `artwork` is the built-in board's SVG, `layout` a phone's own, and `loadEmoji` answers with emoji.txt.
 * @param {HTMLElement} host
 * @param {any} options */
export declare function mountBoard(host: HTMLElement, { artwork: source, loadEmoji, copyText, unsent, onReserve, launcher: externalLauncher, input: externalInput, haptic, suggest, layout, emojiMemory, restoreFocus, }?: any): {
    open: (focus?: boolean) => void;
    close: () => void;
    /** 'timed' takes a length, 'fixed' is on or off, 'none' has no haptics. */
    haptics: string;
    setHaptic(ms: any): void;
    /** Call before clearing the field, so the last word counts. */
    finishWord(): void;
    refreshWords: () => void;
    launcherRect: () => any;
    destroy(): void;
};
