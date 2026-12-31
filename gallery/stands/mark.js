import * as bs from "../../src/index.js";
import { add, FOUR, states } from "../stand.js";

export default (at) => { at.classList.add("column"); const mark = bs.mountMark(add(at), { label: "Import" }); states(at, FOUR, mark.set); };
