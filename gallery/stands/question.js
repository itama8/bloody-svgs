import * as bs from "../../src/index.js";
import { add } from "../stand.js";

export default (at) => { bs.mountQuestion(add(at, "fill"), { text: "Which size below MH-4?", choices: [{ id: "225", label: "225 mm" }, { id: "300", label: "300 mm", note: "0.4 m shallower" }], other: "Something else" }); };
