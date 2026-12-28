/** Every value the design decides, and what each one means. Nothing else in the library may hold a colour.
 * A page overrides any of them in CSS: `:root { --bs-yours: rebeccapurple }`. They follow the page's `color-scheme`. */
export declare const tokens: {
    ink: {
        value: string;
        means: string;
    };
    quiet: {
        value: string;
        means: string;
    };
    paper: {
        value: string;
        means: string;
    };
    rule: {
        value: string;
        means: string;
    };
    well: {
        value: string;
        means: string;
    };
    yours: {
        value: string;
        means: string;
    };
    "yours-deep": {
        value: string;
        means: string;
    };
    "yours-mid": {
        value: string;
        means: string;
    };
    "yours-light": {
        value: string;
        means: string;
    };
    "yours-edge": {
        value: string;
        means: string;
    };
    on: {
        value: string;
        means: string;
    };
    ask: {
        value: string;
        means: string;
    };
    "ask-deep": {
        value: string;
        means: string;
    };
    "ask-mid": {
        value: string;
        means: string;
    };
    "ask-light": {
        value: string;
        means: string;
    };
    "on-ask": {
        value: string;
        means: string;
    };
    "still-deep": {
        value: string;
        means: string;
    };
    "still-mid": {
        value: string;
        means: string;
    };
    "still-light": {
        value: string;
        means: string;
    };
    "still-edge": {
        value: string;
        means: string;
    };
    font: {
        value: string;
        means: string;
    };
};
/** Other sets of the person's colour. The meanings stay the same. Use `<html data-bs-theme="notepad">`. */
export declare const themes: {
    notepad: {
        yours: string;
        "yours-deep": string;
        "yours-mid": string;
        "yours-light": string;
        "yours-edge": string;
        on: string;
    };
};
export declare const css: string;
