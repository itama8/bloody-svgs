import * as bs from "../../src/index.js";
import { add } from "../stand.js";

export default (at) => {
	at.style.minHeight = "300px"; at.style.alignItems = "start";
	bs.mountMenu(add(at), { label: "Add", items: [["Note", "note", "N"], ["Table", "table", "T"], ["Picture", "picture", "P"], ["File", "files", "F"], ["Link", "link", "L"], ["Drawing", "draw", "D"]].map(([label, icon, key]) => ({ id: icon, label, icon, key })) });
};
