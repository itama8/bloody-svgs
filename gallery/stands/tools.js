import * as bs from "../../src/index.js";
import { add } from "../stand.js";

export default (at) => {
	let items = [["note", "Note", "note"], ["mark", "Mark", "draw", false], ["link", "Link", "link", false], ["bin", "Delete", "bin", undefined, true], ["undo", "Undo", "undo"]].map(([id, label, icon, on, off]) => ({ id, label, icon, on, off }));
	const tools = bs.mountTools(add(at), { label: "Board", value: items, onPick(id) { items = items.map((it) => (it.on === undefined ? it : { ...it, on: it.id === id && !it.on })); tools.set(items); } });
};
