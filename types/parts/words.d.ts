/** The two layers of text a liquid needs. Put the dots before them. The real, readable text stays in the control itself. */
export declare const twice: (html: any) => string;
/** Shows dark text where it is dry and light text where it is wet. `path` is the liquid's outline. */
export declare function part(dry: any, wet: any, path: any): void;
/** Where the letters are in a layer of text, for `Dots.words`. */
export declare function wordsIn(layer: any, pad?: number): any[];
