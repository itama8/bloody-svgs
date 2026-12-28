/** A word with its letters as 0 to 25, and `turns`: the same without doubles, which a swipe can't show. */
export declare function entryOf(word: any, common: any, id?: number): {
    word: any;
    common: any;
    id: number;
    letters: any[];
    turns: any[];
};
/** Which group a swipe looks for a word in: by its first and last letter. */
export declare const ends: ({ turns }: {
    turns: any;
}) => any;
/** The index at once, for a short list or a test. An index comes back as it is. */
export declare function indexNow(entries: any): any;
/** english.txt as `[{ word, common }]`. */
export declare function createWords(text: any): any[];
export declare const ownCommon = 165;
/** Lifts known words and adds new ones, keeping the list in order. */
export declare function withOwn(entries: any, own: any): any;
/** The index of a list and a person's own words. The last few asked for are kept. */
export declare function wordIndex(text: any, own?: any[]): any;
