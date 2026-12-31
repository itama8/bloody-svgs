import * as bs from "../../src/index.js";
import { add } from "../stand.js";

export default (at) => {
	bs.mountNav(add(at), { label: "Places", items: [{ id: "canvas", label: "Canvas", icon: "canvas" }, { id: "files", label: "Files", icon: "files" }, { id: "tasks", label: "Tasks", icon: "tasks", badge: true }, { id: "people", label: "People", icon: "people" }] });
	bs.mountNav(add(at), { label: "Show", items: ["All", "Open", "Done"].map((label) => ({ id: label, label })) });
};
