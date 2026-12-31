export declare const learnWeights: {
    used: number;
    usedMost: number;
    after: number;
    afterMost: number;
    swap: number;
    swapMost: number;
};
export declare function createLearner({ load, save, record, weights }?: {
    load?: () => any;
    record?: () => void;
    save?: () => void;
    weights?: {
        used: number;
        usedMost: number;
        after: number;
        afterMost: number;
        swap: number;
        swapMost: number;
    };
}): {
    on: boolean;
    restore: (profile: any) => void;
    /** Told when there are words to teach: a profile came in, or a word is newly known. Answers with what ends that. */
    onRestore(listener: any): () => void;
    /** How much to raise each candidate, given the word before and what it is up against. */
    lift(word: any, previous: any, rivals: any): number;
    /** Words used at least twice, with the spelling last used. */
    known: () => any[];
    /** A finished word. `outcome` is kept, picked (from the row), removed or typed. Returns the word if it is newly known. */
    note(event: any): any;
};
/** The candidates in the order this person would want them. */
export declare function reorder(found: any, learner: any, previous: any): any;
