// The keyboard with its files inside it, 1.4 MB, for a build that makes one script and takes no files from a package, such as
// a Pi Roam plugin's page.
import boards from "./boards.json";
import emoji from "./emoji.txt";
import english from "./english.txt";
import layouts from "./layouts.json";
import { loadKeyboard as load, mountKeyboard as mount } from "./keyboard.js";

const files = (name) => ({ text: { "emoji.txt": emoji, "english.txt": english }[name] ?? (name === "layouts.json" ? JSON.stringify(layouts) : boards[name.slice(7, -4)]) });
/** @type {typeof import("./index.js").mountKeyboard} */
export const mountKeyboard = (host, options = {}) => mount(host, { files, ...options });
/** @type {typeof import("./index.js").loadKeyboard} */
export const loadKeyboard = (options = {}) => load({ files, ...options });
