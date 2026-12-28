export declare const about: {
    use: string;
    avoid: string;
    liquid: string;
    options: {
        label: string;
        placeholder: string;
        value: string;
        rooms: string;
        items: string;
        keyboard: string;
        onSend: string;
        onChange: string;
        onItems: string;
        onRoom: string;
        onMove: string;
    };
    handle: {
        set: string;
        setItems: string;
        open: string;
        peek: string;
        badge: string;
        compose: string;
        rest: string;
        send: string;
        useKeyboard: string;
        setHaptic: string;
    };
    example: string;
};
export type Item = {
    id: string;
    label: string;
};
export type MountKeyboard = typeof import("../keyboard/index.js").mountKeyboard;
export type Keys = {
    mount: MountKeyboard;
} & Omit<NonNullable<Parameters<MountKeyboard>[1]>, "input" | "launcher" | "onSend" | "onSize">;
/** @typedef {{ id: string, label: string }} Item */
/** @typedef {typeof import("../keyboard/index.js").mountKeyboard} MountKeyboard */
/** @typedef {{ mount: MountKeyboard } & Omit<NonNullable<Parameters<MountKeyboard>[1]>, "input" | "launcher" | "onSend" | "onSize">} Keys */
/** `host` needs a height. The box sits at its foot and grows upward, over whatever is behind.
 * @param {Element} host
 * @param {{ label?: string, placeholder?: string | ((items: Item[]) => string), value?: string, rooms?: { id: string, label: string, icon?: string, content: HTMLElement }[], items?: Item[], keyboard?: Keys, onSend?: (text: string, items: Item[]) => void | Promise<void>, onChange?: (text: string) => void, onItems?: (items: Item[]) => void, onRoom?: (id: string | null) => void, onMove?: (open: number) => void }} [options]
 * @returns {{ set(text: string): void, setItems(items: Item[]): void, open(id: string | null): void, peek(id: string | null): void, badge(id: string, words: string | null): void, compose(): void, rest(): void, send(): Promise<void>, useKeyboard(options: Keys | null): Promise<void>, setHaptic(ms: number): void, destroy(): void }} */
export declare function mountPrompt(host: Element, { label, placeholder, value, rooms, items, keyboard: first, onSend, onChange, onItems, onRoom, onMove }?: {
    label?: string;
    placeholder?: string | ((items: Item[]) => string);
    value?: string;
    rooms?: {
        id: string;
        label: string;
        icon?: string;
        content: HTMLElement;
    }[];
    items?: Item[];
    keyboard?: Keys;
    onSend?: (text: string, items: Item[]) => void | Promise<void>;
    onChange?: (text: string) => void;
    onItems?: (items: Item[]) => void;
    onRoom?: (id: string | null) => void;
    onMove?: (open: number) => void;
}): {
    set(text: string): void;
    setItems(items: Item[]): void;
    open(id: string | null): void;
    peek(id: string | null): void;
    badge(id: string, words: string | null): void;
    compose(): void;
    rest(): void;
    send(): Promise<void>;
    useKeyboard(options: Keys | null): Promise<void>;
    setHaptic(ms: number): void;
    destroy(): void;
};
