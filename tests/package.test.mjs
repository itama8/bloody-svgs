// The library as an app gets it: packed, installed, bundled and minified, typed, and in React.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { build } from "esbuild";

const root = join(import.meta.dirname, "..");
test("types suit a strict app", () => { execFileSync(join(root, "node_modules/.bin/tsc"), ["-p", "tests/types"], { cwd: root, stdio: "pipe" }); });
test("packed and installed elsewhere, it bundles, and an app gets only what it uses", async () => {
	const dir = mkdtempSync(join(tmpdir(), "bloody-app-"));
	try {
		const [{ filename, files }] = JSON.parse(execFileSync("npm", ["pack", "--json", "--pack-destination", dir], { cwd: root }));
		const names = files.map((f) => f.path); for (const need of ["AGENTS.md", "LICENSE", "NOTICE.md", "catalogue.json", "docs/language.md", "src/stage/feel.wasm"]) assert.ok(names.includes(need), need);
		writeFileSync(join(dir, "package.json"), '{"private":true,"type":"module"}'); execFileSync("npm", ["install", "--offline", "--ignore-scripts", "--no-audit", "--legacy-peer-deps", `./${filename}`], { cwd: dir, stdio: "pipe" });
		const size = async (code) => { writeFileSync(join(dir, "app.js"), code); await build({ entryPoints: [join(dir, "app.js")], bundle: true, minify: true, format: "esm", outfile: join(dir, "out.js"), logLevel: "silent" }); return statSync(join(dir, "out.js")).size; };
		const one = await size('import { mountSwitch } from "bloody-svgs"; mountSwitch(document.body, { label: "x" });'), all = await size('import * as b from "bloody-svgs"; console.log(b);');
		assert.ok(one < 26_000, `one control is ${one} bytes`); assert.ok(one < all / 2, `${one} of ${all}`);
	} finally { rmSync(dir, { recursive: true }); }
});
