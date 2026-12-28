/** Space between dots. DOT is how big one is, and ROOM the area each has. Big enough to jostle: that slight clunkiness is the character, so do not refine it away. */
export declare const GAP = 5, DOT = 2.15, ROOM: number;
/** Reads the colours again and redraws. Call it after changing theme by hand. The system's own change is noticed. */
export declare function repaint(): void;
/** Three layers of shade, deep at the bottom and pale on top, with waves where they meet. `share` is how far up a dot lies. */
export declare function layers(share: any, along: any, t: any): number;
/** Where each dot belongs in a volume, given as a row of heights. Dot `i` always owns the same share of the volume, so when the
    volume moves its dots travel with it, and the shares are spread so that any number of dots covers the volume evenly. */
export declare class Volume {
    put: any;
    from: any;
    sum: Float32Array<ArrayBuffer>;
    h: Float32Array<ArrayBuffer>;
    long: number;
    count: number;
    t: number;
    extra: any[];
    /** `put(along, up)` says where a point is on the page. A dot is born where `from` says, or on the floor below its place. */
    constructor(put: any, from?: any);
    /** Gives the shape: `long` in length, with `height(k)` at each of `n` places along it. `count` fixes the number of dots. */
    set(long: any, n: any, height: any, count?: any): this;
    get area(): number;
    place(i: any, floor: any): any;
}
/** A liquid made of dots. */
export declare class Dots {
    canvas: HTMLCanvasElement;
    pen: CanvasRenderingContext2D;
    next: Int32Array<any>;
    room: any;
    e: number;
    volume: any;
    n: any;
    want: number;
    cells: Int32Array<ArrayBuffer>;
    shades: string[];
    painted: any;
    /** The dots are drawn on a canvas put into `box`, just before `before`. `scope` ends them with their component.
     * `words` are the places with text on them, as `[x, y, half width, half height]`. There the dots draw closer and deepen, so it can be read. */
    constructor(scope: any, box: any, before?: any);
    grow(room: any): void;
    /** Stirs it up, by 0 to 1. */
    stir(e: any): void;
    /** Pushes the dots away from a point. */
    press(x: any, y: any, e?: number): void;
    /** Moves on by `dt` seconds toward `volume`, and draws. True while there is more to do. */
    step(dt: any, volume?: any): boolean;
    /** Finds every dot's place, and brings dots in or lets them go as the volume changes. */
    aim(now: any, dt?: number): void;
    /** One small step: each dot is steered to its place, carried by the stir, and pushed off its neighbours. Gives the fastest speed, squared. */
    push(h: any): number;
    /** Sorts dots into cells one gap wide, so each looks only at the few around it. */
    crowd(): void;
    draw(): void;
}
