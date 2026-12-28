// The React adapter, minified and in strict mode, as an app would ship it.
import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { build } from "esbuild";
import { nap, openPage } from "./page.mjs";

test("React: mounts once, follows value and state, calls the latest callback, and cleans up", async () => {
	const { outputFiles: [{ text }] } = await build({
		stdin: { resolveDir: join(import.meta.dirname, ".."), loader: "jsx", contents: `
			import { StrictMode, useState } from "react"; import { createRoot } from "react-dom/client"; import { flushSync } from "react-dom";
			import { mountSwitch, mountWorkButton } from "./src/index.js"; import { Bloody } from "./src/react.js";
			const words = { ready: "Go", working: "Working", stopped: "Stopped", done: "Done" };
			function App() { const [on, setOn] = useState(false), [state, setState] = useState("ready"); window.go = (s) => flushSync(() => setState(s)); window.on = on; window.turn = (v) => flushSync(() => setOn(v));
				return <><Bloody mount={mountSwitch} label="Snap" value={on} onChange={(v) => { window.heard = [on, v]; setOn(v); }} /><Bloody mount={mountWorkButton} words={words} state={state} /></>; }
			const root = createRoot(document.body.appendChild(document.createElement("div"))); flushSync(() => root.render(<StrictMode><App /></StrictMode>)); window.root = root;` },
		bundle: true, minify: true, write: false, format: "esm", jsx: "automatic", define: { "process.env.NODE_ENV": '"development"' },
	});
	const page = await openPage("/blank");
	try {
		await page.run(`await import(URL.createObjectURL(new Blob([${JSON.stringify(text)}],{type:"text/javascript"})))`); await nap(100);
		assert.equal(await page.run('return document.querySelectorAll(".bs-switch").length'), 1);
		const click = () => page.run('document.querySelector("[role=switch]").click()');
		await click(); await nap(50); assert.deepEqual(await page.run("return heard"), [false, true]);
		await click(); await nap(50); assert.deepEqual(await page.run("return heard"), [true, false]);
		await page.run("turn(true)"); await nap(50); assert.equal(await page.run('return document.querySelector("[role=switch]").getAttribute("aria-checked")'), "true");
		await page.run('go("working")'); await nap(50); assert.equal(await page.run('return document.querySelector(".bs-work-button button").dataset.state'), "working");
		await page.run("root.unmount()"); await nap(50); assert.equal(await page.run('return document.querySelectorAll(".bs").length'), 0); assert.deepEqual(page.errors, []);
	} finally { await page.close(); }
});
