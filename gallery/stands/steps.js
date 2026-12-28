import * as bs from "../../src/index.js";
import { acts, add } from "../stand.js";

export default (at) => {
	at.classList.add("column");
	const files = [["photos", "Site photos", "24 photos"], ["survey", "Survey", "310 rows"], ["notes", "Notes", "Which date?"], ["budget", "Budget", "2 sheets"]], steps = bs.mountSteps(add(at, "fill"), { label: "Files", steps: files.map(([id, label]) => ({ id, label })) });
	let now = 1;
	const show = (state = "now") => files.forEach(([id, , note], i) => (i < now ? steps.set(id, id === "notes" ? "ask" : "done", note) : i === now ? steps.set(id, state, state === "now" ? "Reading" : "Stopped") : steps.set(id, "wait", "")));
	acts(at, { undo: ["Back", () => { now = Math.max(0, now - 1); show(); }], stop: ["Stop", () => show("stopped")], plus: ["Next", () => { now = Math.min(files.length, now + 1); show(); }] });
	show();
};
