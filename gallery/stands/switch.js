import * as bs from "../../src/index.js";
import { add } from "../stand.js";

export default (at) => { at.classList.add("column"); for (const [label, value] of [["Snap into line", true], ["Show who is here", false]]) bs.mountSwitch(add(at, "fill"), { label, value }); };
