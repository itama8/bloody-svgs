// The gallery, which shows everything at once, on every kind of screen.
import assert from "node:assert/strict";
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
		}
		if (how.calm) { await page.run("scrollTo(0,0)"); await nap(1200); assert.equal(await page.frames(), 0); }
		assert.ok(await page.run('const at=document.getElementById("keyboard").getBoundingClientRect(),is=document.querySelector("#keyboard .bs-keyboard").shadowRoot.querySelector(".panel").getBoundingClientRect();return is.top>=at.top&&is.bottom<=at.bottom+1&&is.height>200'), "the keyboard is in its place");
		assert.deepEqual(page.errors, []);
	} finally { await page.close(); }
});
});
