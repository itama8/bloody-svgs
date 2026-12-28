export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        value: string;
        label: string;
        empty: string;
        onShow: string;
    };
    handle: {
        set: string;
    };
    example: string;
};
export type Entry = {
    id: string;
    who: string;
    text: string;
    yours?: boolean;
    about?: {
        id: string;
        label: string;
    }[];
    note?: string;
    picture?: string | {
        src: string;
        alt: string;
    };
};
export type Said = {
    entries: Entry[];
    state?: "working" | "ask" | "stopped" | "done";
    words?: string;
};
/** @typedef {{ id: string, who: string, text: string, yours?: boolean, about?: { id: string, label: string }[], note?: string, picture?: string | { src: string, alt: string } }} Entry */
/** @typedef {{ entries: Entry[], state?: "working" | "ask" | "stopped" | "done", words?: string }} Said */
/** @param {Element} host
 * @param {{ value?: Entry[] | Said, label?: string, empty?: string, onShow?: (id: string) => void }} [options]
 * @returns {{ set(value: Entry[] | Said): void, destroy(): void }} */
export declare function mountTalk(host: Element, { value, label, empty, onShow }?: {
    value?: Entry[] | Said;
    label?: string;
    empty?: string;
    onShow?: (id: string) => void;
}): {
    set(value: Entry[] | Said): void;
    destroy(): void;
};
