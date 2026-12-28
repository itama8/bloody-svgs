// The stage with its simulation inside it, 480 kB, for a build that makes one script and takes no files from a package, such as
// a Pi Roam plugin's page.
import kit from "./feel.json";
import { mountStage as mount } from "./stage.js";

/** @type {typeof import("./index.js").mountStage} */
export const mountStage = (host, options) => mount(host, { wasm: Uint8Array.from(atob(kit.base64), (c) => c.charCodeAt(0)), ...options });
