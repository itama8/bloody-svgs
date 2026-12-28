import * as bs from "../../src/index.js";
import { add, FOUR, states } from "../stand.js";

export default (at) => {
	at.classList.add("column");
	const about = [{ id: "mh3", label: "MH-3" }], entries = [{ id: "1", who: "Mei", yours: true, text: "Is [[mh3]] steep enough?", about }, { id: "2", who: "Sushi", text: "It falls 1 in 210. It needs 1 in 180.", about: [] }], words = { working: "Checking MH-4", ask: "Which size?", stopped: "Stopped at MH-4" };
	const talk = bs.mountTalk(add(at, "fill"), { value: { entries, state: "working", words: words.working } });
	states(at, FOUR, (state) => talk.set({ entries, state, words: words[state] }));
};
