/** What a part of a drawing can do when it plays. A drawing borrows these and never brings its own, so they all move alike.
 * `--ad` is when it starts. Everything is back where it began after two seconds, so a drawing can play again. */
export declare const moves: {
    write: {
        does: string;
        time: string;
        at: string;
    };
    type: {
        does: string;
        time: string;
        at: string;
    };
    caret: {
        does: string;
        time: string;
        at: string;
    };
    rewrite: {
        does: string;
        time: string;
        at: string;
    };
    grow: {
        does: string;
        time: string;
        at: string;
    };
    flow: {
        does: string;
        time: string;
        at: string;
    };
    fill: {
        does: string;
        time: string;
        from: string;
        at: string;
    };
    rise: {
        does: string;
        time: string;
        from: string;
        at: string;
    };
    drop: {
        does: string;
        time: string;
        hidden: boolean;
        at: string;
    };
    land: {
        does: string;
        time: string;
        at: string;
    };
    receive: {
        does: string;
        time: string;
        at: string;
    };
    send: {
        does: string;
        time: string;
        at: string;
    };
    appear: {
        does: string;
        time: string;
        hidden: boolean;
        at: string;
    };
    lift: {
        does: string;
        time: string;
        hidden: boolean;
        at: string;
    };
    flap: {
        does: string;
        time: string;
        at: string;
    };
    open: {
        does: string;
        time: string;
        from: string;
        at: string;
    };
    look: {
        does: string;
        time: string;
        at: string;
    };
    sweep: {
        does: string;
        time: string;
        hidden: boolean;
        at: string;
    };
    step: {
        does: string;
        time: string;
        faint: boolean;
        at: string;
    };
    beat: {
        does: string;
        time: string;
        at: string;
    };
    stack: {
        does: string;
        time: string;
        at: string;
    };
};
/** What the classes of a drawing mean. Two inks, and a pen that writes them. */
export declare const css: string;
