import { mountStage as mount } from "./stage.js";

export { about, load } from "./stage.js";
/** Unlike the others this waits, since it fetches the Blood kit first. A scene it can't use is refused with the reason.
 * @param {Element} host
 * @param {{ scene: object | string, label?: string, onChoose?: (chosen: { label: string }) => void, wasm?: string | URL | Uint8Array }} options
 * @returns {Promise<{ destroy(): void }>} */
export const mountStage = (host, { wasm = new URL("./feel.wasm", import.meta.url), ...options }) => mount(host, { ...options, wasm });
