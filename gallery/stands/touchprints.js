import * as bs from "../../src/index.js";
import { add } from "../stand.js";

export default (at) => { const prints = bs.mountTouchprints(document.body, { enabled: false }); bs.mountSwitch(add(at, "fill"), { label: "Show where fingers land", onChange: (on) => prints.setEnabled(on) }); };
