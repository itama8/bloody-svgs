/** Lets a hand move a piece of artwork along any path. The rider follows the finger exactly, then settles on the nearest step.
 * A real `<input type="range">` holds the value, so keys, focus and screen readers work. `components/path.js` shows it in use. */
/**
 * @param {Object} options
 * @param {SVGPathElement} options.track       the geometry the rider follows
 * @param {SVGGraphicsElement} options.rider   artwork moved with a transform; draw it around 0,0
 * @param {HTMLInputElement} options.input     the semantic control
 * @param {SVGPathElement} [options.progress]  drawn in behind the rider; given the track's d and pathLength="1"
 * @param {Element[]} [options.hit]            extra drag targets, such as a wide invisible copy of the track
 * @param {number[]} [options.stops]           fraction of the length for each step value 0..n-1
 * @param {boolean} [options.orient]           turn the rider to face along the path
 * @param {boolean} [options.closed]           a loop: dragging stops at the seam instead of jumping across it
 * @param {(value: number) => string} [options.valueText]  read out by screen readers
 * @param {(frame: { fraction: number, value: number, point: DOMPoint, angle: number, dragging: boolean }) => void} [options.onFrame]
 */
export declare function follow({ track, rider, input, progress, hit, stops, orient, closed, valueText, onFrame, }: {
    track: SVGPathElement;
    rider: SVGGraphicsElement;
    input: HTMLInputElement;
    progress?: SVGPathElement;
    hit?: Element[];
    stops?: number[];
    orient?: boolean;
    closed?: boolean;
    valueText?: (value: number) => string;
    onFrame?: (frame: {
        fraction: number;
        value: number;
        point: DOMPoint;
        angle: number;
        dragging: boolean;
    }) => void;
}): {
    length: number;
    /** Move to a step value, settling as if the keyboard had done it. */
    set(value: any): void;
    readonly fraction: number;
    destroy(): void;
};
