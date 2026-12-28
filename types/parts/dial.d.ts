/** Makes an element a slider to a screen reader and to the keys. `read()` gives the value and `set(value)` changes it.
 * The function it returns says a value aloud. */
export declare function dial(s: any, el: any, { label, max, page }: {
    label: any;
    max: any;
    page?: number;
}, read: any, set: any): (value: any, words: any) => void;
