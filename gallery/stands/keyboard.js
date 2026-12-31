import * as bs from "../../src/index.js";
import { loadKeyboard, mountKeyboard } from "../../src/keyboard/index.js";
import { leftOut } from "../arrange.js";
import { add } from "../stand.js";

const all = (await (await fetch(new URL("../../catalogue.json", import.meta.url))).json()).keyboards;
const keyboards = Object.fromEntries(Object.entries(all).filter(([id]) => new URLSearchParams(location.search).has("all") || !leftOut.keyboards.includes(id)));
export const wide = true;
export default async (at) => {
	at.classList.add("column");
	const row = add(at), box = add(at, "fill"); row.style.cssText = "max-width:100%;overflow-x:auto"; box.style.cssText = "height:480px;max-width:420px";
	const how = (layout) => ({ layout: layout || undefined, added: layout === "gboard", suggest: true });
	let keys, asked = 0;
	const show = async (layout) => {
		const mine = ++asked, next = document.createElement("div"); next.style.height = "100%";
		const made = await mountKeyboard(next, how(layout));
		if (mine !== asked) return made.destroy();
		keys?.destroy(); box.replaceChildren(next); keys = made; keys.open(false);
	};
	bs.mountNav(row, { label: "Keyboard", items: [{ id: "", label: "Bloody" }, ...Object.entries(keyboards).map(([id, { name }]) => ({ id, label: name.replace(/ keyboard$| input.*$|^microsoft /gi, "") }))], onChange: show });
	await show("");
	for (const id of Object.keys(keyboards)) loadKeyboard(how(id)).catch(() => {});
};
