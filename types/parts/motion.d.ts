/** A value that has a speed, so it can be caught and sent elsewhere without a jump. */
export declare class Spring {
    x: any;
    to: any;
    v: number;
    constructor(x?: number, time?: number, bounce?: number);
    /** Goes there at once. To move there, change `to`. */
    set(x: any): void;
    step(dt: any): boolean;
}
/** Puts `part(dt)` on the page's one clock until it answers false. In a control use `scope.clock`, which also takes it off. */
export declare function wake(part: any): void;
/** Takes a part off the clock. */
export declare function sleep(part: any): void;
