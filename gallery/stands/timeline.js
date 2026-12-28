import * as bs from "../../src/index.js";
import { add } from "../stand.js";

export const wide = true;
export default (at) => {
	at.classList.add("column");
	const line = bs.mountTimeline(add(at, "fill"), { label: "Site report", steps: [["a", "Write up the visit", "Draft 1"], ["b", "Who was there?"], ["c", "Shorter, please", "Draft 2"], ["d", "Add the photos"], ["e", "Now for the client", "Draft 3"], ["f", "Check the dates"]].map(([id, label, draft]) => ({ id, label, draft })), draft: "c" });
	const row = add(at, "stand");
	bs.mountNav(add(row), { label: "Look", items: ["Moons", "Stars", "Comets", "Pods", "Prism"].map((label) => ({ id: label.toLowerCase(), label })), onChange: (look) => line.set({ look }) });
	bs.mountSwitch(add(row), { label: "Waiting", onChange: (pending) => line.set({ pending }) });
};
