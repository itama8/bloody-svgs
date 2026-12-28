import * as bs from "../../src/index.js";
import { add } from "../stand.js";

export default (at) => { for (const [drawing, label] of [["scan", "Inventory"], ["helper", "Helper"]]) bs.mountTile(add(at), { drawing, label }); };
