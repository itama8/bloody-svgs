export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        text: string;
        why: string;
        choices: string;
        other: string;
        value: string;
        onAnswer: string;
    };
    handle: {
        set: string;
    };
    example: string;
};
/** @param {Element} host
 * @param {{ text: string, why?: string, choices?: { id: string, label: string, note?: string }[], other?: string, value?: string | null, onAnswer?: (answer: string, own: boolean) => void }} options
 * @returns {{ set(answer: string | null): void, destroy(): void }} */
export declare function mountQuestion(host: Element, { text, why, choices, other, value, onAnswer }: {
    text: string;
    why?: string;
    choices?: {
        id: string;
        label: string;
        note?: string;
    }[];
    other?: string;
    value?: string | null;
    onAnswer?: (answer: string, own: boolean) => void;
}): {
    set(answer: string | null): void;
    destroy(): void;
};
