export declare const typedWeights: {
    common: number;
    slip: number;
    wrong: number;
    extra: number;
    missing: number;
    swapped: number;
    unfinished: number;
    left: number;
};
/** Words the tapped letters may have meant: neighbours hit, letters missed, doubled or swapped, or a word not finished yet. */
export declare function createTyped(entries: any, centres: any, weights?: {
    common: number;
    slip: number;
    wrong: number;
    extra: number;
    missing: number;
    swapped: number;
    unfinished: number;
    left: number;
}): {
    read: (text: any, count?: number) => any[];
    add: (word: any, common: any) => void;
};
/** Lifts known words and adds new ones, keeping the list in order. */
export declare function withOwn(entries: any, own: any): any;
export declare function createSuggestions(text: any, own?: any[], learner?: any): {
    ready: Promise<void>;
    /** Letter centres in key widths. Cheap to repeat; only a new shape rebuilds the index. */
    layout(centres: any): void;
    readonly usable: boolean;
    swipe: (points: any, previous: any, count?: number) => any;
    typed: (word: any, previous: any) => any;
    /** The learner may outlive this keyboard. */
    destroy(): void;
    /** Tell the learner how a word turned out. */
    note(event: any): void;
};
