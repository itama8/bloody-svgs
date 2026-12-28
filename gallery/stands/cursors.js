import * as bs from "../../src/index.js";
import { ground } from "../stand.js";

export default (at) => {
	// Sushi goes where you press, and Mei keeps away.
	const box = ground(at, 240), others = bs.mountCursors(box), put = (x, y) => others.set([{ id: "mei", name: "Mei", x: Math.max(20, box.clientWidth - x - 70), y: Math.max(20, 200 - y) }, { id: "sushi", name: "Sushi", x, y }]);
	box.style.cursor = "pointer"; put(60, 130);
	box.addEventListener("click", (e) => { const b = box.getBoundingClientRect(); put(Math.min(b.width - 80, e.clientX - b.left), Math.min(b.height - 45, e.clientY - b.top)); });
};
