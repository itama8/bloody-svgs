// Compiled, never run: how a TypeScript app calls the library.
import { mountNav, mountSwitch, mountWorkButton, setFeel } from "bloody-svgs";
import { Dots, scope, Volume } from "bloody-svgs/parts";
import { mountKeyboard } from "bloody-svgs/keyboard";
import { mountStage } from "bloody-svgs/stage";

declare const host: HTMLElement;
const nav = mountNav(host, { items: [{ id: "a", label: "A" }], onChange: (id) => id.toUpperCase() });
nav.set("a");
mountSwitch(host, { label: "Snap", onChange: (on) => !on }).destroy();
mountWorkButton(host, { words: { ready: "", working: "", stopped: "", done: "" } }).set({ progress: 0.5 });
setFeel({ pace: 70 });
const s = scope(host, "x", "");
new Dots(s, s.el).step(0.016, new Volume((x: number, y: number) => [x, y]));
void mountStage(host, { scene: {} }).then((stage) => stage.destroy());
void mountKeyboard(host, { layout: "gboard", added: true, suggest: true, onSend: (text) => void text.trim() }).then((keys) => { keys.open(); void keys.heightFor(390).toFixed(); });
// @ts-expect-error A state nobody knows.
mountWorkButton(host, { words: { ready: "", working: "", stopped: "", done: "" } }).set({ state: "busy" });
