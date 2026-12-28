import * as bs from "../../src/index.js";
import { acts, add } from "../stand.js";

export const wide = true;
export default (at) => {
	at.classList.add("column");
	const row = add(at, "stand"), all = [["jar", "Travel", 9, 20, (v) => `₹${v}k of ₹20k`], ["tank", "Storage", 14, 20, (v) => `${v * 5}% full`], ["glass", "Day", 6, 20, (v) => `${(v * 0.4).toFixed(1)} of 8 hours`]].map(([shape, label, value, max, words]) => ({ value, it: bs.mountVessel(add(row), { shape, label, value, max, words }) }));
	const pour = (by) => { for (const v of all) { v.value = Math.min(20, Math.max(0, v.value + by)); v.it.set(v.value, v.value > 17); } };
	acts(at, { plus: ["Pour", () => pour(3)], undo: ["Tip some out", () => pour(-3)], bin: ["Empty", () => pour(-20)] });
};
