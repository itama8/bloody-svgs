import * as bs from "../../src/index.js";
import { add } from "../stand.js";

export default (at) => {
	let done = 0, timer;
	const work = bs.mountWorkButton(add(at, "fill"), { words: { ready: "Read the files", working: "Reading", stopped: "Stopped", done: "Read" }, onChange(state) {
		clearInterval(timer);
		if (state === "ready" || done >= 1) done = 0;
		if (state === "working") timer = setInterval(() => { done = Math.min(1, done + 0.02); work.set({ progress: done }); if (done >= 1) clearInterval(timer); }, 100);
	} });
};
