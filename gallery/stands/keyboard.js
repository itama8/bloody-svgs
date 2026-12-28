import * as bs from "../../src/index.js";
import { mountKeyboard } from "../../src/keyboard/index.js";
import { add } from "../stand.js";

const { keyboards } = await (await fetch(new URL("../../catalogue.json", import.meta.url))).json();
export const wide = true;
export default async (at) => {
	at.classList.add("column");
	const row = add(at), box = add(at, "fill"); row.style.cssText = "max-width:100%;overflow-x:auto"; box.style.cssText = "height:480px;max-width:420px";
	let keys, asked = 0;
	const show = async (layout) => {
		const mine = ++asked, next = document.createElement("div"); next.style.height = "100%";
		const made = await mountKeyboard(next, { layout: layout || undefined, added: layout === "gboard", suggest: true });
		if (mine !== asked) return made.destroy();
		keys?.destroy(); box.replaceChildren(next); keys = made; keys.open(false);
	};
	bs.mountNav(row, { label: "Keyboard", items: [{ id: "", label: "Ours" }, ...Object.entries(keyboards).map(([id, { name }]) => ({ id, label: name.replace(/ keyboard$| input.*$|^microsoft /gi, "") }))], onChange: show });
	await show("");
};
