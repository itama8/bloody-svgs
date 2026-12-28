export declare const pageKeys: {
    Letters: string;
    Symbols: string;
    MoreSymbols: string;
    Engineering: string;
    Emoji: string;
};
/** Where a word delete from `at` starts. The space before the word stays, and a line break is its own step. */
export declare function wordStart(value: any, at: any): any;
/** `pages`, for a board drawn as separate pages, maps each mode it has to what that page's keys type. */
export declare function createPhoneKeyboardTyping(pages: any): {
    readonly mode: string;
    readonly shift: string;
    readonly isSymbols: boolean;
    keyValue: (id: any) => any;
    resetShiftTap: () => void;
    /** A swiped word uses up a single Shift, as a tapped letter does. */
    endShift(): void;
    alternateFor: (id: any, printed: any) => any;
    supportsHold: (id: any, alternate: any) => boolean;
    /** Back to the letter keys, whatever is showing. */
    showLetters(): void;
    activate: (id: any, { value, start, end }: {
        end: any;
        start: any;
        value: any;
    }, { held, alternate, glyph: pressed, now }?: {
        held?: boolean;
        now?: number;
    }) => {
        type: string;
        text: any;
        start: any;
        end: any;
    };
};
