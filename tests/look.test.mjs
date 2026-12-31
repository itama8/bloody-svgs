// The gallery, which shows everything at once, on every kind of screen.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { nap, openPage } from "./page.mjs";

describe("the gallery", { concurrency: true }, () => {
for (const [name, how] of Object.entries({ "wide and light": { width: 1100 }, "phone, dark, by touch": { width: 390, dark: true, touch: true }, "less movement": { width: 1000, calm: true } })) test(name, async () => {
	const page = await openPage("/gallery/index.html", how);
	try {
		assert.equal(await page.run("return document.documentElement.scrollWidth<=innerWidth"), true);
		assert.equal(await page.run('return document.documentElement.hasAttribute("data-ready")'), true);
		if (how.touch) {
			const b = await page.box("#Switch .bs-switch:not(:has([aria-checked=true]))"); await page.tap(b.x + b.w - 24, b.cy); await nap(200);
			assert.equal(await page.run('return document.querySelectorAll("#Switch [aria-checked=true]").length'), 2);
			const drop = await page.box("#Drop .bs-stage svg"); await page.tap(drop.cx, drop.cy); await nap(100);
			assert.deepEqual(await page.run('const it=document.querySelector("#Drop .bs-stage svg");return [document.activeElement===it,getComputedStyle(it).outlineStyle]'), [true, "none"], "a touch draws no box round it");
		}
		if (how.calm) { await page.run("scrollTo(0,0)"); await nap(1200); assert.equal(await page.frames(), 0); }
		assert.ok(await page.run('const at=document.querySelector("#Keyboard .bs-keyboard").parentElement.getBoundingClientRect(),is=document.querySelector("#Keyboard .bs-keyboard").shadowRoot.querySelector(".panel").getBoundingClientRect();return is.top>=at.top&&is.bottom<=at.bottom+1&&is.height>200'), "the keyboard is in its place");
		assert.deepEqual(page.errors, []);
	} finally { await page.close(); }
});
test("every control works from its own example, as a new one does", async () => {
	const page = await openPage("/gallery/index.html?examples&all"), { controls } = JSON.parse(readFileSync(new URL("../catalogue.json", import.meta.url)));
	try {
		assert.deepEqual(page.errors, []);
		for (const name of Object.keys(controls)) if (name !== "Stage") assert.ok(await page.run(`return document.querySelector("#${name} .bs")!==null||${name === "Touchprints"}`), name);
	} finally { await page.close(); }
});
test("an icon tapped, or carried into the liquid, gives it its shape", async () => {
	const page = await openPage("/gallery/index.html"), held = () => page.run('return document.querySelector(".tool[aria-pressed=true]").title');
	try {
		const map = await page.box('.tool[title="map"]'); await page.click(map.cx, map.cy); assert.equal(await held(), "map");
		const chat = await page.box('.tool[title="chat"]'), pool = await page.box("#pool"), from = await page.box('.tool[title="chat"]');
		assert.ok(chat && pool); await page.drag([from.cx, from.cy], [from.cx, from.cy - 200]); assert.equal(await held(), "chat");
		await page.click(...await page.box('.tool[title="undo"]').then((b) => [b.cx, b.cy])); assert.equal(await held(), "map");
		await page.click(...await page.box('.tool[title="moon"]').then((b) => [b.cx, b.cy])); assert.equal(await page.run("return document.documentElement.dataset.scheme"), "dark");
		assert.deepEqual(page.errors, []);
	} finally { await page.close(); }
});
});
