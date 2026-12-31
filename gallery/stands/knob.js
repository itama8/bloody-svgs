import * as bs from "../../src/index.js";
import { add } from "../stand.js";

export default (at) => {
	bs.mountKnob(add(at), { label: "Chaos", value: 55, onChange: (chaos) => bs.setFeel({ chaos }) });
	bs.mountKnob(add(at), { label: "Give", value: 1, max: 4, words: (v) => ["Rigid", "Tight", "Firm", "Soft", "Loose"][v], onChange: (give) => bs.setFeel({ give }) });
};
