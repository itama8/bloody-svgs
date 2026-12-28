import { mkdirSync, writeFileSync } from "node:fs";
import { files, root } from "./collect.mjs";

const all = await files();
for (const dir of ["svg/drawings", "svg/icons"]) mkdirSync(new URL(dir, root), { recursive: true });
for (const [path, text] of Object.entries(all)) writeFileSync(new URL(path, root), text);
console.log(`${Object.keys(all).length} files written`);
