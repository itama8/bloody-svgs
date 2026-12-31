import * as bs from "../../src/index.js";
import { ground } from "../stand.js";

export default (at) => {
	const el = ground(at, 320), here = document.createElement("div");
	here.innerHTML = bs.icon("plus"); here.style.cssText = "position:absolute;inset:0;display:grid;place-items:center;color:var(--bs-quiet);pointer-events:none"; el.append(here);
	bs.mountSpotMenu(el, { label: "Canvas", items: [["chat", "Ask"], ["note", "Note"], ["link", "Link"], ["draw", "Draw"], ["tasks", "Task"]].map(([icon, label]) => ({ id: icon, label, icon })), onPick: () => here.remove() });
};
