import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { drawing as check } from "../scripts/rules.mjs";
import { addDrawings, drawing } from "../src/index.js";
import { clamp, Spring, Volume } from "../src/parts/index.js";

test("the design rules hold and the made files are fresh", () => { execFileSync(process.execPath, ["scripts/check.mjs"], { cwd: new URL("..", import.meta.url), stdio: "pipe" }); });

test("the rules refuse what an agent is likely to get wrong", () => {
	const good = { shows: "a", use: "b", plays: "c", art: '<path class="ink pen" d="M 1 1 H 9" /><path class="yours pen m-rewrite" d="M 1 5 H 9" />' }, says = (art) => check("x", { ...good, art: good.art + art }).join(" ");
	assert.deepEqual(check("x", good), []);
	assert.match(says('<path class="ink" stroke="red" d="" />'), /names a colour/);
	assert.match(says('<path class="ink" style="fill:#123456" d="" />'), /names a colour/);
	assert.match(says('<rect class="ink m-land" x="1" y="1" />'), /before it is drawn/);
	assert.match(says('<path class="ink m-wobble" d="" />'), /nobody knows/);
	assert.match(says('<circle class="ink" cx="80" cy="4" r="2" />'), /outside its field/);
	assert.match(says('<text class="ink">hi</text>'), /more than shapes/);
	assert.match(says('<path class="ink" onclick="x()" d="" />'), /script/);
	assert.match(check("x", { ...good, art: '<path class="ink m-write" d="" />' }).join(" "), /nothing of the person's/);
});

test("a volume spreads any number of dots evenly, and a dot keeps its share as the volume moves", () => {
	const volume = new Volume((x, y) => [x, y]);
	for (const n of [50, 200, 900]) {
		volume.set(200, 21, () => 40, n);
		const cells = new Array(8).fill(0);
		for (let i = 0; i < n; i++) { const [x, y] = volume.place(i); cells[Math.floor(clamp(x, 0, 199) / 50) + 4 * (y > 20 ? 1 : 0)]++; }
		for (const c of cells) assert.ok(Math.abs(c - n / 8) <= Math.max(3, n * 0.03), `${n}: ${cells}`);
	}
	volume.set(200, 21, () => 40, 200); const [was] = volume.place(17);
	volume.set(210, 21, () => 40, 200); assert.ok(Math.abs(volume.place(17)[0] - was) < 11);
});

test("a spring ends where it was sent, at any frame rate", () => {
	for (const fps of [30, 60, 120]) { const s = new Spring(0); s.to = 10; let n = 0; while (s.step(1 / fps)) assert.ok(++n < 1000); assert.equal(s.x, 10); }
});

test("artwork is refused by name and labels are made safe", () => {
	assert.throws(() => drawing("nope"), /No drawing "nope"/);
	assert.ok(!drawing("scan", { label: '"><img onerror=1>' }).includes("<img"));
	addDrawings({ own: { shows: "", use: "", plays: "", art: "<path/>" } }); assert.match(drawing("own"), /<path\/>/);
});

test("the example in docs/drawing.md keeps its own rules", () => {
	const [, code] = /```js\nreceipt: (\{[\s\S]*?\}),?\n```/.exec(readFileSync(new URL("../docs/drawing.md", import.meta.url), "utf8"));
	assert.deepEqual(check("receipt", new Function(`return ${code}`)()), []);
});
