import * as bs from "../../src/index.js";
import { add } from "../stand.js";

export default (at) => {
	let items = [["a", "Outfall line", "Which pipe size?", "ask"], ["b", "Survey", "Row 120 of 310", "working"], ["d", "Pump curve", "The file won't open", "stopped"], ["e", "Weekly plan", "Monday", "later"], ["f", "Pipe table", "84 pipes", "done"]].map(([id, label, note, state]) => ({ id, label, note, state }));
	const move = (state) => (id) => { items = items.map((it) => (it.id === id ? { ...it, state } : it)); tasks.set(items); }, tasks = bs.mountTasks(add(at, "fill"), { value: items, onLater: move("later"), onDone: move("done") });
};
