import * as bs from "../../src/index.js";
import { ground } from "../stand.js";

export default (at) => {
	// What you choose lands where you chose it.
	const el = ground(at, 320), put = (icon, x, y) => { const it = document.createElement("div"); it.innerHTML = bs.icon(icon); it.style.cssText = `position:absolute;left:${x - 10}px;top:${y - 10}px;color:var(--bs-yours);pointer-events:none`; el.append(it); };
	put("plus", el.clientWidth / 2, 160);
	bs.mountSpotMenu(el, { label: "Canvas", items: [["chat", "Ask"], ["note", "Note"], ["link", "Link"], ["draw", "Draw"], ["tasks", "Task"]].map(([icon, label]) => ({ id: icon, label, icon })), onPick: (id, where) => put(id, where.x, where.y) });
};
