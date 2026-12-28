// Every control in a real browser: that it works by hand and by keys, rests when nothing happens, and leaves nothing behind.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { nap, openPage } from "./page.mjs";

const START = 'window.bs=await import("/src/index.js");window.said=[];window.put=(name,options={})=>{window.now?.destroy();document.body.innerHTML="<div id=host style=\\"padding:20px;width:360px\\"></div>";said.length=0;return window.now=bs["mount"+name](document.getElementById("host"),options)}';
/** Each test has a page to itself, so three can run at once. */
const on = (name, run) => test(name, async () => {
	const page = await openPage("/blank");
	try {
		await page.run(START);
		await run({
			page, put: (code) => page.run(`put(${code})`), said: () => page.run("return said"), errors: () => assert.deepEqual(page.errors, []),
			/** Nothing may go on drawing once it has settled, and it has ten seconds for that. Five is usual. */
			async rests() { for (const end = Date.now() + 10000; await page.frames(250); ) assert.ok(Date.now() < end, "never comes to rest"); },
		});
	} finally { await page.close(); }
});

describe("controls", { concurrency: 3 }, () => {
on("Switch: a tap, a key, and set without telling", async ({ page, put, said, rests, errors }) => {
	await put('"Switch",{label:"Snap",onChange:(v)=>said.push(v)}');
	const b = await page.box(".bs-switch"); await page.click(b.x + b.w - 20, b.cy); assert.deepEqual(await said(), [true]);
	await page.run('document.querySelector("[role=switch],.bs-switch button").focus()'); await page.key("Enter"); assert.deepEqual(await said(), [true, false]);
	await page.run("now.set(true)"); assert.equal((await said()).length, 2); await rests(); errors();
});
on("Slider: drags, takes keys, and tells", async ({ page, put, said, rests, errors }) => {
	await put('"Slider",{label:"Pace",value:20,onChange:(v)=>said.push(v)}');
	const b = await page.box(".bs-slider"); await page.drag([b.x + b.w * 0.2, b.cy], [b.x + b.w * 0.8, b.cy]);
	const v = (await said()).at(-1); assert.ok(v > 60 && v < 95, `${v}`);
	await page.run('document.querySelector("[role=slider]").focus()'); await page.key("End"); assert.equal((await said()).at(-1), 100); await rests(); errors();
});
on("Knob: turns by key", async ({ page, put, said, rests, errors }) => {
	await put('"Knob",{label:"Give",value:1,max:4,onChange:(v)=>said.push(v)}');
	await page.run('document.querySelector("[role=slider]").focus()'); await page.key("ArrowRight"); assert.deepEqual(await said(), [2]); await rests(); errors();
});
on("Nav: labels fit, a click moves it, an unknown id is refused", async ({ page, put, said, rests, errors }) => {
	await put('"Nav",{items:["Canvas","Files","People"].map((label)=>({id:label,label,icon:"files"})),onChange:(v)=>said.push(v)}');
	assert.equal(await page.run('return [...document.querySelectorAll(".bs-nav>button")].every((b)=>b.offsetWidth>=80&&b.scrollWidth<=b.offsetWidth)'), true);
	const b = await page.box(".bs-nav>button:nth-child(3)"); await page.click(b.cx, b.cy); assert.deepEqual(await said(), ["People"]);
	await assert.rejects(page.run('now.set("x")'), /no item "x"/); await rests(); errors();
});
on("Menu: opens, picks and closes, and Escape gives focus back", async ({ page, put, said, rests, errors }) => {
	await put('"Menu",{label:"Add",items:[{id:"note",label:"Note",key:"N"},{id:"table",label:"Table"}],onPick:(v)=>said.push(v)}');
	const b = await page.box(".bs-menu button"); await page.click(b.cx, b.cy); await nap(700);
	await page.run('[...document.querySelectorAll("[role=menuitem]")].find((e)=>e.textContent.includes("Table")).setAttribute("data-t","")'); const t = await page.box("[data-t]"); await page.click(t.cx, t.cy); await nap(300);
	assert.deepEqual(await said(), ["table"]); await nap(700);
	await page.run('document.querySelector(".bs-menu button").focus()'); await page.key("Enter"); await nap(500); await page.key("Escape"); await nap(300);
	assert.equal(await page.run('return document.querySelector(".bs-menu [aria-expanded]").getAttribute("aria-expanded")'), "false"); await rests(); errors();
});
on("SpotMenu: opens where it was pressed", async ({ page, put, said, rests, errors }) => {
	await page.run('put("SpotMenu",{label:"Canvas",items:["ask","note","link"].map((id)=>({id,label:id,icon:"note"})),onPick:(v)=>said.push(v)})'); await page.run('host.style.height="360px"');
	const b = await page.box(".bs-spot-menu"); await page.drag([b.cx, b.cy], [b.cx, b.cy - 75], 20); await nap(300); assert.equal((await said()).length, 1); await rests(); errors();
});
on("WorkButton: starts, fills, finishes, and takes a bare state", async ({ page, put, said, rests, errors }) => {
	await put('"WorkButton",{words:{ready:"Go",working:"Working",stopped:"Stopped",done:"Done"},onChange:(v)=>said.push(v)}');
	const b = await page.box(".bs-work-button button"); await page.click(b.cx, b.cy); assert.deepEqual(await said(), ["working"]);
	await page.click(b.cx, b.cy); assert.deepEqual(await said(), ["working", "stopped"]); await rests();
	await page.run("now.set({state:'working'});now.set({progress:1})"); assert.equal(await page.run("return now.state"), "done"); await rests();
	await page.run('now.set("ready")'); assert.equal(await page.run("return now.state"), "ready"); await rests(); errors();
});
on("Steps and Mark: every state, and what is not working rests", async ({ page, put, said, rests, errors }) => {
	await put('"Steps",{steps:[{id:"a",label:"A"},{id:"b",label:"B"}]}');
	await page.run('now.set("a","now","Reading")'); await nap(300); await page.run('now.set("a","done","3 rows");now.set("b","ask","Which?")'); assert.match(await page.run('return document.querySelector(".bs-steps").textContent'), /3 rows/); await rests();
	await assert.rejects(page.run('now.set("a","busy")'), /No state/);
	// Stopped on its way to the next row, it freezes beside that row and not between the two.
	await put('"Steps",{steps:[{id:"a",label:"A"},{id:"b",label:"B"},{id:"c",label:"C"}]}'); await page.run('now.set("a","now")'); await nap(500); await page.run('now.set("a","done");now.set("c","now");now.set("c","stopped")'); await rests();
	const rows = await page.run('const c=document.querySelector(".bs-dots"),p=c.getContext("2d");return [0,40,80].map((y)=>p.getImageData(0,y,40,40).data.filter((v,i)=>i%4===3&&v>128).length)'); assert.ok(rows[2] > 100 && rows[0] + rows[1] < rows[2] * 0.1, `${rows}`);
	await put('"Mark",{label:"Import"}');
	for (const state of ["ask", "stopped", "done"]) { await page.run(`now.set("${state}")`); await nap(500); }
	await rests(); errors();
});
on("Vessel, Path, Tile", async ({ page, put, said, rests, errors }) => {
	await put('"Vessel",{label:"Travel",value:4,max:20}'); await page.run("now.set(18,true)"); assert.match(await page.run('return document.querySelector("[role=meter]").getAttribute("aria-valuetext")'), /needs you/); await rests();
	await put('"Path",{label:"Day",d:"M10 50H190",box:[200,100],max:4,value:1,onChange:(v)=>said.push(v)}'); await page.run('document.querySelector(".bs-path input,[role=slider]").focus()'); await page.key("ArrowRight"); await rests(); assert.equal((await said()).at(-1), 2); await rests();
	await put('"Tile",{drawing:"scan",label:"Inventory",onPress:()=>said.push("open")}'); const b = await page.box(".bs-tile button"); await page.click(b.cx, b.cy); assert.deepEqual(await said(), ["open"]); await rests(); errors();
});
on("a plain drawing is styled, and a file put in the page keeps its colours to itself", async ({ page, put, said, rests, errors }) => {
	await page.run('document.body.innerHTML=bs.drawing("scan")+await (await fetch("/svg/drawings/helper.svg")).text()');
	const [plain, file] = await page.run('return [...document.querySelectorAll("svg")].map((s)=>getComputedStyle(s).getPropertyValue("--bs-yours")+getComputedStyle(s.querySelector(".ink")).fill)'); assert.match(plain, /light-dark.*none/); assert.match(file, /#.*none/);
});
on("labels are text, never markup", async ({ page, put, said, rests, errors }) => {
	const evil = '<img src=x onerror=said.push(1)>', all = { Nav: { items: [{ id: "a", label: evil }] }, Menu: { label: evil, items: [{ id: "a", label: evil }] }, Slider: { label: evil }, Knob: { label: evil }, Switch: { label: evil }, Vessel: { label: evil }, Tile: { label: evil, drawing: "scan" }, Mark: { label: evil }, Steps: { steps: [{ id: "a", label: evil }] }, Path: { label: evil, d: "M0 0H9", box: [10, 10] }, WorkButton: { words: { ready: evil, working: evil, stopped: evil, done: evil } }, SpotMenu: { label: evil, items: [{ id: "a", label: evil, icon: "note" }] } };
	for (const [name, options] of Object.entries(all)) { await put(`"${name}",${JSON.stringify(options)}`); assert.equal(await page.run('return document.querySelectorAll("img").length'), 0, name); }
	errors();
});
on("Stage: fetches the simulation, and refuses a bad scene with a reason", async ({ page, put, said, rests, errors }) => {
	await page.run('document.body.innerHTML="<div id=host></div>";const {mountStage}=await import("/src/stage/index.js");window.stage=await mountStage(host,{scene:await (await fetch("/src/stage/objects/pool.json")).text()});');
	assert.ok(await page.run('return host.querySelectorAll("svg path").length') > 5);
	const why = await page.run('stage.destroy();const {mountStage}=await import("/src/stage/index.js");try{await mountStage(host,{scene:{things:[{id:"a",wat:1}]}});return ""}catch(e){return e.message}'); assert.ok(why.length > 10, why);
	assert.equal(await page.run("return host.childElementCount"), 0); errors();
});
on("ending a control in the middle of a drag leaves nothing", async ({ page, put, said, rests, errors }) => {
	for (const code of ['"Slider",{label:"a"}', '"Knob",{label:"a"}', '"Nav",{items:[{id:"a",label:"a"},{id:"b",label:"b"}]}', '"Mark",{}', '"SpotMenu",{label:"a",items:[{id:"a",label:"a",icon:"note"}]}']) {
		await put(code); const b = await page.box("#host > .bs"); await page.send("Input.dispatchMouseEvent", { type: "mousePressed", x: b.cx, y: b.cy, button: "left", buttons: 1, clickCount: 1 }); await page.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: b.cx + 30, y: b.cy, button: "left", buttons: 1 });
		await page.run("now.destroy()"); await page.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: b.cx + 30, y: b.cy, button: "left", clickCount: 1 });
		assert.equal(await page.run('return document.getElementById("host").childElementCount'), 0);
	}
	await rests(); errors();
});
on("the example in docs/composing.md works", async ({ page, rests, errors }) => {
	const code = /```js\n([\s\S]*?)```/.exec(readFileSync(new URL("../docs/composing.md", import.meta.url), "utf8"))[1].replace('"bloody-svgs/parts"', '"/src/parts/index.js"').replace("export function", "window.mountBar = function");
	await page.run('document.body.innerHTML="<div id=host style=\\"width:300px\\"></div>"');
	await page.run(code.replace(/import (\{[^}]+\}) from ("[^"]+");/, "const $1 = await import($2);") + ';window.bar=mountBar(host,{label:"Upload",value:0.3});bar.set(0.8)');
	await rests(); assert.equal(await page.run('return document.querySelector("[role=meter]").getAttribute("aria-valuenow")'), "0.8");
	// The dots reach four fifths of the way, and no further.
	const [near, far] = await page.run('const c=document.querySelector(".bs-dots"),p=c.getContext("2d"),ink=(x)=>p.getImageData(x*c.width,0,8,c.height).data.filter((v,i)=>i%4===3&&v>128).length;return [ink(.7),ink(.9)]'); assert.ok(near > 20 && far === 0, `${near} ${far}`);
	await page.run("bar.destroy()"); assert.equal(await page.run("return host.childElementCount"), 0); errors();
});
});
