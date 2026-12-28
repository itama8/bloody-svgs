import { loadKeyboard as load, mountKeyboard as mount } from "./keyboard.js";

export { about, suggestionHeight } from "./keyboard.js";
// Written out one by one, since that is how a bundler finds the files it has to bring.
const here = (name) => ({ "layouts.json": () => new URL("./layouts.json", import.meta.url), "emoji.txt": () => new URL("./emoji.txt", import.meta.url), "english.txt": () => new URL("./english.txt", import.meta.url) }[name] ?? (() => { const board = name.slice(7, -4); return new URL(`./boards/${board}.svg`, import.meta.url); }))();
/** Like the stage this waits, since it fetches its artwork first. `host` needs a height: the keyboard sits at its foot.
 * @param {Element} host
 * @param {Partial<Parameters<typeof mount>[1]>} [options] */
export const mountKeyboard = (host, options = {}) => mount(host, { files: here, ...options });
/** Fetches a keyboard before it is asked for, so that it is there at once. Takes the options you will mount it with.
 * @param {Partial<Parameters<typeof load>[0]>} [options] */
export const loadKeyboard = (options = {}) => load({ files: here, ...options });
