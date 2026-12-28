export declare function createWords(text: any): any[];
export declare const swipeWeights: {
    reach: number;
    letters: number;
    along: number;
    length: number;
    common: number;
    ends: number;
    tall: number;
    stray: number;
};
export declare function createSwipe(entries: any, centres: any, weights?: {
    reach: number;
    letters: number;
    along: number;
    length: number;
    common: number;
    ends: number;
    tall: number;
    stray: number;
}): {
    read: (points: any, count?: number) => {
        word: any;
        score: any;
    }[];
    add: (word: any, common: any) => void;
};
