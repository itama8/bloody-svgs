/** How everything responds. One set of numbers for the whole page, so no control has a feel of its own. */
export declare const feel: {
    speed: number;
    chaos: number;
    bounce: number;
    runny: number;
};
/** The feel at the start. `setFeel()` goes back to it. */
export declare const FEEL: {
    pace: number;
    chaos: number;
    give: number;
};
/** Tunes the feel. `pace` is how fast (0 to 100), `chaos` how wild inside (0 to 100), `give` how firm outside (0 rigid to 4 loose).
 * @param {{ pace?: number, chaos?: number, give?: number }} [next] */
export declare function setFeel(next?: {
    pace?: number;
    chaos?: number;
    give?: number;
}): {
    pace: number;
    chaos: number;
    give: number;
};
/** True for a person who asked for less movement. Everything then goes straight to where it is going. */
export declare const calm: MediaQueryList | {
    matches: false;
};
/** Keeps a value between two others. */
export declare const clamp: (v: any, lo: any, hi: any) => number;
/** A number as SVG and CSS want it. */
export declare const f: (v: any) => any;
