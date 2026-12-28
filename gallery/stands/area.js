import * as bs from "../../src/index.js";
import { add, states } from "../stand.js";

export default (at) => {
	at.classList.add("column");
	const place = add(at, "fill"); place.style.cssText = "position:relative;height:110px;margin-top:44px";
	const says = { draft: ["Draft", "Two moved", [{ id: "keep", label: "Keep" }, { id: "no", label: "Discard" }]], live: ["Live", "Checks each photo", []], working: [undefined, "Row 120 of 310", []], ask: [undefined, "Two levels disagree", []], stopped: [undefined, "Row 120 of 310", []] };
	const look = (state) => ({ state, label: says[state][0], words: says[state][1], actions: says[state][2] }), area = bs.mountArea(place, look("draft"));
	states(at, { draft: ["draw", "Draft"], live: ["picture", "Live"], working: ["drop", "Working"], ask: ["chat", "Needs you"], stopped: ["stop", "Stopped"] }, (id) => area.set(look(id)));
};
