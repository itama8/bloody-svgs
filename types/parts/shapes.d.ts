import { Spring } from "./motion.js";
/** The two round ends and the neck of a drop lying along a line, as a volume. Gives half its width at `x`. */
export declare function lobes(x: any, long: any, r0: any, r1: any, neck: any): number;
/** A drop lying along a line: round ends of radius `a` and `b`, thin in the middle when pulled long. */
export declare function dropPath(from: any, to: any, a: any, b: any, mid: any, put: any): string;
/** The drop that marks a place. The end in front runs ahead and the other follows. */
export declare class Drop {
    a: Spring;
    b: Spring;
    press: Spring;
    constructor();
    put(a: any, b: any): void;
    go(a: any, b: any): void;
    step(dt: any): boolean;
    /** How hard it is moving, from 0 to 1. */
    get rush(): number;
    path(half: any, rest: any, put: any): string;
}
/** A smooth line through points, given as `[x, y]`. */
export declare function through(points: any): string;
/** Liquid lying along a floor, which swells up under one place. To move it sinks, runs along the floor and rises again. */
export declare class Swell {
    crisp: number;
    n: number;
    h: Float32Array<ArrayBuffer>;
    v: Float32Array<ArrayBuffer>;
    c: Spring;
    half: number;
    long: number;
    held: boolean;
    up: number;
    /** A higher `crisp` gives squarer shoulders. */
    constructor(crisp?: number);
    /** `long` is the floor's length. */
    size(long: any): void;
    shape(x: any, still: any): number;
    put(at: any, half: any): void;
    go(at: any, half: any): void;
    /** Pushes the surface at a point. */
    poke(at: any, by: any): void;
    get rush(): number;
    step(dt: any): boolean;
    /** How much of it there is once it has come to rest, as heights added up. Its dots neither come nor go on the way. */
    get rest(): number;
    fill(volume: any, high: any): any;
    /** `put(along, up)` says where a point is on the page. */
    path(put: any): string;
}
/** Liquid in a tank, as a row of heights from 0 to 1. It jets up from under a point, or drains away through one. */
export declare class Tank {
    h: any[];
    v: number[];
    level: any;
    age: number;
    from: any;
    beads: any[] | {
        x: number;
        y: number;
        vx: number;
        vy: number;
        r: number;
    }[];
    begun: number;
    waves: number;
    constructor(level: any, { n, wide, high, jet, narrow, empty }?: {
        empty?: number;
        high?: number;
        jet?: number;
        n?: number;
        narrow?: number;
        wide?: number;
    });
    /** Shoots up from under `from`, and comes to stand at `level`. */
    fill(level: any, from: any): void;
    drain(from: any): void;
    step(dt: any): boolean;
    /** The surface, `lift` higher and `ahead` columns along, from `x0` to `x1`. */
    path(x0: any, x1: any, lift?: number, ahead?: number): string;
    /** `x0` to `x1` is the width it stands in. The thrown drops are a few dots each. */
    fillDots(volume: any, wide: any): any;
}
/** The edge of a liquid, at `u` from 0 to 1 along it. It leans as it moves, and rings in exact waves that die where it lands. */
export declare function front(u: any, x: any, lean: any, e: any, t: any): number;
