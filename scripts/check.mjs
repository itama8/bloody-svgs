// npm run check: the design rules, and whether the made files are up to date.
import { existsSync, readdirSync } from "node:fs";
import { art } from "../src/drawings/art.js";
import { icons } from "../src/icons.js";
import { files, read, root } from "./collect.mjs";
import * as rules from "./rules.mjs";

const bad = [...rules.colours()], index = read("src/index.js");
for (const [name, it] of Object.entries(art)) bad.push(...rules.drawing(name, it));
for (const [name, it] of Object.entries(icons)) bad.push(...rules.icon(name, it));
for (const file of readdirSync(new URL("src/components/", root))) {
	const { about } = await import(new URL(`src/components/${file}`, root));
	bad.push(...rules.control(`src/components/${file}`, read(`src/components/${file}`), about));
	if (!index.includes(`./components/${file}`)) bad.push(`src/components/${file}: is not exported from src/index.js.`);
}
for (const [path, text] of Object.entries(await files())) if (!existsSync(new URL(path, root)) || read(path) !== text) bad.push(`${path}: is out of date. Run npm run build.`);
if (bad.length) { console.error(bad.join("\n")); process.exitCode = 1; } else console.log("The rules hold.");
