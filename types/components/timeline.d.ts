export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        steps: string;
        value: string;
        draft: string;
        pending: string;
        look: string;
        mark: string;
        label: string;
        onChange: string;
    };
    handle: {
        set: string;
    };
    example: string;
};
export type Step = {
    id: string;
    label: string;
    draft?: string;
};
export type Look = "moons" | "stars" | "comets" | "pods" | "prism";
/** @typedef {{ id: string, label: string, draft?: string }} Step */
/** @typedef {"moons" | "stars" | "comets" | "pods" | "prism"} Look */
/** @param {Element} host
 * @param {{ steps: Step[], value?: string | null, draft?: string | null, pending?: boolean | string, look?: Look, mark?: (kind: "step" | "draft", step: Step, on: number) => string, label?: string, onChange?: (at: { value: string | null, draft: string | null }) => void }} options
 * @returns {{ set(next: string | null | { steps?: Step[], value?: string | null, draft?: string | null, pending?: boolean | string, look?: Look }): void, destroy(): void }} */
export declare function mountTimeline(host: Element, { steps, value, draft, pending, look, mark, label, onChange }: {
    steps: Step[];
    value?: string | null;
    draft?: string | null;
    pending?: boolean | string;
    look?: Look;
    mark?: (kind: "step" | "draft", step: Step, on: number) => string;
    label?: string;
    onChange?: (at: {
        value: string | null;
        draft: string | null;
    }) => void;
}): {
    set(next: string | null | {
        steps?: Step[];
        value?: string | null;
        draft?: string | null;
        pending?: boolean | string;
        look?: Look;
    }): void;
    destroy(): void;
};
