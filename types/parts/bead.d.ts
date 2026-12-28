import { Dots, Volume } from "./liquid.js";
import { Spring } from "./motion.js";
import { Drop } from "./shapes.js";
/** A bead of liquid that lies at one place on a line, and runs along it to the next. It says what is happening there:
 * working churns, ask is gold, stopped is frozen where it was, and here just lies there. */
export declare class Bead {
    drop: Drop;
    size: Spring;
    dots: Dots;
    volume: Volume;
    seen: any;
    x: any;
    half: number;
    doing: any;
    /** It lies in `box`, on a line `across` from its left, or from its top with `level`. Set `wake` to the control's clock. */
    constructor(scope: any, box: any, { r, across, level }?: {
        across?: number;
        level?: boolean;
        r?: number;
    });
    /** Goes to a place, or away without one. `half` is half its length there, when it lies under something long. */
    to(x: any, half?: any): void;
    /** Is there at once, for when the page moved and not the bead. */
    put(x: any, half?: any): void;
    /** Says what is happening: here, working, ask or stopped. */
    is(doing: any): void;
    step(dt: any): boolean;
}
