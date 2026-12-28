// A page in headless Chromium, driven over its debugging protocol. No library needed. CHROMIUM names another browser.
import { spawn } from "node:child_process";
import { createReadStream, mkdtempSync, rmSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";

const root = join(import.meta.dirname, ".."), types = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml" };
/** What a Pi Roam page allows, the strictest place these controls have to work. A blank page has it, and a breach is an error. */
const POLICY = "default-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; script-src 'self' 'wasm-unsafe-eval'";
export const nap = (ms) => new Promise((done) => setTimeout(done, ms));
export async function openPage(path, { width = 1000, height = 900, dark = false, calm = false, touch = false } = {}) {
	const server = createServer((ask, answer) => {
		const url = new URL(ask.url, "http://x").pathname;
		if (url === "/blank" || url === "/open") return answer.writeHead(200, { "content-type": "text/html", ...(url === "/blank" && { "content-security-policy": POLICY }) }).end('<!doctype html><html data-ready><meta name="viewport" content="width=device-width"><body>');
		const file = join(root, normalize(url));
		if (!file.startsWith(root) || !statSync(file, { throwIfNoEntry: false })?.isFile()) return answer.writeHead(404).end();
		answer.writeHead(200, { "content-type": types[extname(file)] ?? "text/plain" }); createReadStream(file).pipe(answer);
	});
	await new Promise((done) => server.listen(0, "127.0.0.1", done));
	const home = mkdtempSync(join(tmpdir(), "bloody-")), browser = spawn(process.env.CHROMIUM ?? "chromium", ["--headless", "--no-sandbox", "--hide-scrollbars", "--remote-debugging-port=0", `--user-data-dir=${home}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
	const address = await new Promise((done, fail) => { let said = ""; browser.stderr.on("data", (d) => { said += d; const m = /ws:\/\/[^\s]+/.exec(said); if (m) done(m[0]); }); browser.on("exit", () => fail(new Error(said))); });
	const target = (await (await fetch(`http://${new URL(address).host}/json`)).json()).find((t) => t.type === "page"), socket = new WebSocket(target.webSocketDebuggerUrl), waiting = new Map(), errors = [];
	await new Promise((done) => (socket.onopen = done));
	let id = 0;
	socket.onmessage = ({ data }) => {
		const it = JSON.parse(data);
		if (it.id) { waiting.get(it.id)(it); waiting.delete(it.id); }
		if (it.method === "Runtime.exceptionThrown") errors.push(it.params.exceptionDetails.exception?.description ?? it.params.exceptionDetails.text);
		if (it.method === "Runtime.consoleAPICalled" && it.params.type === "error") errors.push(it.params.args.map((a) => a.value ?? a.description).join(" "));
	};
	const send = (method, params = {}) => new Promise((done, fail) => { waiting.set(++id, (it) => (it.error ? fail(new Error(it.error.message)) : done(it.result))); socket.send(JSON.stringify({ id, method, params })); });
	const run = async (code) => { const { result, exceptionDetails: bad } = await send("Runtime.evaluate", { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true }); if (bad) throw new Error(bad.exception?.description ?? bad.text); return result.value; };
	await send("Runtime.enable"); await send("Page.enable"); await send("Page.addScriptToEvaluateOnNewDocument", { source: 'addEventListener("securitypolicyviolation",(e)=>console.error(`The page refuses ${e.effectiveDirective}: ${e.sample || e.blockedURI} ${e.sourceFile}:${e.lineNumber}`));addEventListener("DOMContentLoaded",()=>{if(location.pathname==="/blank")document.body.style.margin=0})' });
	await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: touch });
	if (touch) await send("Emulation.setTouchEmulationEnabled", { enabled: true });
	await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }, { name: "prefers-reduced-motion", value: calm ? "reduce" : "no-preference" }] });
	await send("Page.navigate", { url: `http://127.0.0.1:${server.address().port}${path}` });
	for (let i = 0; i < 100 && !(await run("return document.documentElement?.hasAttribute('data-ready')").catch(() => false)); i++) await nap(100);
	const mouse = (type, x, y, buttons = 0) => send("Input.dispatchMouseEvent", { type, x, y, button: type === "mouseMoved" && !buttons ? "none" : "left", buttons, clickCount: 1 });
	const box = (css) => run(`const e=document.querySelector(${JSON.stringify(css)});e.scrollIntoView({block:"center"});const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,cx:b.x+b.width/2,cy:b.y+b.height/2}`);
	return {
		run, box, errors, send,
		async click(x, y) { await mouse("mouseMoved", x, y); await mouse("mousePressed", x, y, 1); await mouse("mouseReleased", x, y); },
		async drag(from, to, steps = 10) { await mouse("mouseMoved", ...from); await mouse("mousePressed", ...from, 1); for (let i = 1; i <= steps; i++) { await mouse("mouseMoved", from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps, 1); await nap(12); } await nap(60); await mouse("mouseReleased", ...to); },
		async tap(x, y) { await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] }); await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); },
		async key(key, code = key) { for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode: { Enter: 13, ArrowRight: 39, ArrowLeft: 37, ArrowDown: 40, ArrowUp: 38, Escape: 27, End: 35 }[key] ?? 0, text: key === "Enter" ? "\r" : undefined }); },
		/** How many times the page asks to draw in `ms`. */
		frames: (ms = 500) => run(`const r=requestAnimationFrame;let n=0;window.requestAnimationFrame=(f)=>{n++;return r(f)};await new Promise(d=>setTimeout(d,${ms}));window.requestAnimationFrame=r;return n`),
		async picture(file, clip) { const { data } = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, ...(clip && { clip: { ...clip, scale: 1 } }) }); (await import("node:fs")).writeFileSync(file, Buffer.from(data, "base64")); },
		async close() { socket.close(); browser.kill(); await new Promise((done) => (browser.exitCode !== null || browser.signalCode ? done() : browser.on("exit", done))); server.close(); rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); },
	};
}
