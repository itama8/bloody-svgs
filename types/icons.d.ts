/** Icons say what a control is about. A 24 grid, one line of 1.7, round ends, no fill, about 3 clear all round. */
export declare const icons: {
    canvas: string;
    files: string;
    chat: string;
    tasks: string;
    people: string;
    note: string;
    table: string;
    picture: string;
    link: string;
    draw: string;
    plus: string;
    map: string;
    menu: string;
    undo: string;
    bin: string;
    fit: string;
    block: string;
    stop: string;
    code: string;
    drop: string;
    moon: string;
    send: string;
};
/** Adds icons of your own, as the shapes inside a 24 by 24 drawing. Give it only artwork you trust: it is put in the page as it is. */
export declare function addIcons(more: any): void;
/** An icon as SVG text. It is decoration: the control it sits in carries the name. */
export declare function icon(name: any): string;
