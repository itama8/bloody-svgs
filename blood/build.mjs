// Builds the simulation to src/stage/feel.wasm. `blood` has to be on the PATH, or named by BLOOD.
import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";

const out = "../src/stage/feel.wasm";
process.chdir(import.meta.dirname);
execFileSync(process.env.BLOOD ?? "blood", ["build", "feel.web.feel_draw", "--emit", "cdylib", "--target", "wasm32-unknown-unknown", "-o", out], { stdio: "inherit" });
console.log(`src/stage/feel.wasm, ${statSync(out).size} bytes`);
