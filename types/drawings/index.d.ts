export { art } from "./art.js";
export { moves } from "./motion.js";
/** Adds drawings of your own: `{ name: { shows, use, plays, art } }`. Give it only artwork you trust. docs/drawing.md has the rules. */
export declare function addDrawings(more: any): void;
/** A drawing as SVG text, still. With a `label` it is a picture. Without one it is decoration. The page gets the CSS it needs.
 * @param {string} name
 * @param {{ size?: number, label?: string }} [options] */
export declare function drawing(name: string, { size, label }?: {
    size?: number;
    label?: string;
}): string;
/** Gets a drawing ready to be written: every line becomes a path of length 1, so one dash can hide or show it. */
export declare function readyPen(svg: any, every?: number): void;
