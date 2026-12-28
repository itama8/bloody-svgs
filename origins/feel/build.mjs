// Builds the kit to WebAssembly and packs it with the workbench into one page: dist/feel.html.
// `blood` has to be on the PATH, or named by BLOOD.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

process.chdir(import.meta.dirname);
mkdirSync("dist", { recursive: true });
execFileSync(process.env.BLOOD ?? "blood", ["build", "feel.web.feel_draw", "--emit", "cdylib", "--target", "wasm32-unknown-unknown", "-o", "dist/feel.wasm"], { stdio: "inherit" });
const wasm = readFileSync("dist/feel.wasm");
const packed = gzipSync(wasm, { level: 9 });
const stage = (name, tells, file) => ({ name, tells, data: readFileSync(`objects/${file}.json`, "utf8") });
const stages = [
	stage("Solids", "Drag to turn, flick to spin, tap a red spot.", "solids"),
	stage("Drop", "Click to splash, hold to pull, carry the stone through it.", "drop"),
	stage("Pool", "Throw things in. Light ones float.", "pool"),
	stage("Network", "Written by an agent. Drag to turn, tap a red spot.", "network"),
	stage("Wet well", "Written by an agent. Lift the pump out and drop it back.", "wetwell"),
	stage("Valve", "Written by an agent. Drag to turn, tap a red spot.", "valve"),
];
const page = readFileSync("web/page.html", "utf8")
	.replace("/* PLAYER */", () => readFileSync("web/feel.js", "utf8").replaceAll(/^export /gm, ""))
	.replace("/* WASM */", () => packed.toString("base64"))
	.replace("/* STAGES */", () => JSON.stringify(stages).replaceAll("<", "\\u003c"));
writeFileSync("dist/feel.html", page);
console.log(`dist/feel.wasm ${wasm.length} bytes, ${packed.length} packed. dist/feel.html ${page.length} bytes`);
