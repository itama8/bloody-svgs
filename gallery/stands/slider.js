import * as bs from "../../src/index.js";
import { add } from "../stand.js";

export default (at) => { bs.mountSlider(add(at, "fill"), { label: "Pace", value: 60, words: (v) => (v < 20 ? "Slow motion" : v < 42 ? "Easy" : v < 62 ? "Natural" : v < 85 ? "Brisk" : "Instant"), onChange: (pace) => bs.setFeel({ pace }) }); };
