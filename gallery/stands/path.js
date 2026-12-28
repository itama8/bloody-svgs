import * as bs from "../../src/index.js";
import { add } from "../stand.js";

export default (at) => { const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]; bs.mountPath(add(at, "fill"), { label: "Day", d: "M20 92C70 92 70 30 130 34S200 104 250 84S320 20 380 26", box: [400, 120], max: 6, value: 2, words: (v) => days[v] }); };
