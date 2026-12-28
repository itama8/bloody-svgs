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
on("Timeline: exchange and draft are chosen apart, by hand and by keys, and in every look", async ({ page, put, said, rests, errors }) => {
	const steps = '[{id:"a",label:"One",draft:"Draft 1"},{id:"b",label:"Two"},{id:"c",label:"Three",draft:"Draft 2"}]', on = () => page.run('return [...document.querySelectorAll("[aria-pressed=true]")].map((b)=>b.title)');
	await put(`"Timeline",{steps:${steps},onChange:(v)=>said.push(v)}`); assert.deepEqual(await on(), ["One"]); await rests();
	let b = await page.box("button[title=Three]"); await page.click(b.cx, b.cy); b = await page.box("button[title='Draft 1']"); await page.click(b.cx, b.cy);
	assert.deepEqual(await said(), [{ value: "c", draft: null }, { value: "c", draft: "a" }]); assert.deepEqual(await on(), ["Draft 1", "Three"]);
	// Pressing the same one again answers, and tells nothing new.
	await rests(); await page.click(b.cx, b.cy); assert.equal((await said()).length, 2); assert.ok(await page.frames(100) > 0); await rests();
	await page.run('document.querySelector("button[title=Three]").focus()'); await page.key("ArrowLeft"); await page.key("Enter"); assert.deepEqual((await said()).at(-1), { value: "b", draft: "a" });
	// The liquid lies on what is chosen, and nowhere else.
	await rests(); const wet = await page.run('const at=(y,h)=>[...document.querySelectorAll(".step")].map((s)=>{const c=document.querySelectorAll(".bs-dots")[y],p=c.getContext("2d");return p.getImageData(s.offsetLeft,0,s.offsetWidth,h).data.filter((v,i)=>i%4===3&&v>128).length>60});return [at(0,86),at(1,86)]'); assert.deepEqual(wet, [[false, true, false], [true, false, false]]);
	assert.ok(await page.run('const all=[...document.querySelector(".track").children],last=all.findLastIndex((e)=>e.matches(".bs-dots"));return all.findIndex((e)=>e.matches(".step"))>last'), "the marks lie on the liquid");
	for (const look of ["stars", "comets", "pods", "prism", "moons"]) { await page.run(`now.set({look:"${look}"})`); assert.ok(await page.run('return [...document.querySelectorAll(".marks")].every((m)=>m.querySelector("path,circle")&&!/NaN|undefined/.test(m.innerHTML))'), look); }
	await assert.rejects(page.run('now.set("x")'), /no step "x"/); await assert.rejects(page.run('now.set({draft:"b"})'), /no draft/); await assert.rejects(page.run('now.set({look:"suns"})'), /No look "suns"/);
	assert.deepEqual(await on(), ["Draft 1", "Two"]); await rests(); errors();
});
on("Timeline: waits for an answer, keeps focus as it grows, scrolls to the end, and lets go of what is gone", async ({ page, put, said, rests, errors }) => {
	await page.run('window.many=Array.from({length:12},(_,i)=>({id:"s"+i,label:"Step "+i}));put("Timeline",{steps:many,onChange:(v)=>said.push(v)})'); await rests();
	await page.run('document.querySelector("button[title=\'Step 11\']").focus({preventScroll:true});now.set({pending:"Writing it"})');
	assert.equal(await page.run('return document.querySelector("[role=status]").textContent'), "Writing it"); assert.ok(await page.run('const t=document.querySelector(".bs-timeline");return t.scrollLeft+t.clientWidth>=t.scrollWidth-30')); await nap(1500); assert.ok(await page.frames() > 5, "it churns");
	await page.run('document.querySelector("button[title=\'Step 11\']").click()'); assert.deepEqual(await said(), [], "nothing can be chosen yet");
	await page.run('now.set({pending:false,steps:[...many,{id:"new",label:"New",draft:"Draft"}],value:"new",draft:"new"})');
	assert.deepEqual(await page.run('return [document.activeElement.title,document.querySelector("[role=status]").textContent,document.querySelectorAll(".step").length]'), ["Step 11", "", 13]); await rests();
	await page.run("now.set({steps:many.slice(0,2)})"); assert.equal(await page.run('return document.querySelectorAll("[aria-pressed=true]").length'), 0); await rests();
	await page.run("now.set({steps:[]})"); await rests(); errors();
});
on("Prompt: the draft outlives rooms, sending waits, and a failure keeps it", async ({ page, put, said, rests, errors }) => {
	await page.run('window.room=document.createElement("div");room.style.height="160px";room.innerHTML="<button id=inside>in</button>";put("Prompt",{label:"Ask",rooms:[{id:"map",label:"Map",icon:"map",content:room}],items:[{id:"a",label:"A1"}],onChange:(t)=>said.push(t),onRoom:(r)=>said.push(["room",r]),onItems:(i)=>said.push(["items",i.length]),onSend:(t,i)=>new Promise((yes,no)=>{window.yes=yes;window.no=no;said.push(["send",t,i.length])})});host.style.height="600px"');
	await rests(); const high = () => page.run('return document.querySelector(".box").offsetHeight'), small = await high(); assert.equal(await page.run('const g=document.querySelector(".glance"),c=getComputedStyle(g);return c.visibility+c.textOverflow+g.textContent'), "visibleellipsisAsk…");
	const b = await page.box("textarea"); await page.click(b.cx, b.cy); await page.send("Input.insertText", { text: "half a prompt" }); assert.deepEqual(await said(), ["half a prompt"]); await rests(); const composed = await high(); assert.ok(composed > small + 40, `${composed} ${small}`);
	await page.run("said.length=0"); const m = await page.box("[data-room=map]"); await page.click(m.cx, m.cy); await rests(); assert.ok(Math.abs(await high() - composed - 160) <= 1);
	assert.deepEqual(await page.run('return [document.activeElement.tagName,document.querySelector("textarea").value,document.querySelector(".room").inert]'), ["TEXTAREA", "half a prompt", false]);
	await page.key("Escape"); await rests(); assert.deepEqual(await said(), [["room", "map"], ["room", null]]); assert.equal(await high(), composed);
	await page.run("said.length=0"); await page.key("Enter"); await nap(1500); assert.deepEqual(await said(), [["send", "half a prompt", 1]]); assert.ok(await page.frames() > 5, "it churns");
	await page.key("Enter"); assert.equal((await said()).length, 1, "sent once");
	await page.run("no()"); await rests(); assert.deepEqual(await page.run('return [document.querySelector("textarea").value,document.querySelector("[role=alert]").checkVisibility()]'), ["half a prompt", true]);
	await page.key("Enter"); await page.run("yes()"); await rests(); assert.deepEqual(await page.run('return [document.querySelector("textarea").value,document.querySelector(".send").disabled,document.querySelector(".box").offsetHeight]'), ["", true, small]);
	await page.run('now.set("another");said.length=0;now.compose()'); const x = await page.box(".items button"); await page.click(x.cx, x.cy); assert.deepEqual(await said(), [["items", 0]]);
	await page.run('now.rest();now.peek("map")'); await rests(); assert.ok(await high() > small + 150); assert.equal(await page.run('return document.querySelector("textarea").value'), "another");
	// A room taller than the host scrolls inside it.
	await page.run('room.style.height="2000px"'); await rests(); assert.ok(await page.run('return document.querySelector(".box").getBoundingClientRect().top>=host.getBoundingClientRect().top'));
	await assert.rejects(page.run('now.open("x")'), /no room "x"/); await page.run("now.destroy()"); assert.equal(await page.run('return document.getElementById("host").childElementCount'), 0); errors();
});
on("a plain drawing is styled, and a file put in the page keeps its colours to itself", async ({ page, put, said, rests, errors }) => {
	await page.run('document.body.innerHTML=bs.drawing("scan")+await (await fetch("/svg/drawings/helper.svg")).text()');
	const [plain, file] = await page.run('return [...document.querySelectorAll("svg")].map((s)=>getComputedStyle(s).getPropertyValue("--bs-yours")+getComputedStyle(s.querySelector(".ink")).fill)'); assert.match(plain, /light-dark.*none/); assert.match(file, /#.*none/);
});
on("labels are text, never markup", async ({ page, put, said, rests, errors }) => {
	const evil = '<img src=x onerror=said.push(1)>', all = { Nav: { items: [{ id: "a", label: evil }] }, Menu: { label: evil, items: [{ id: "a", label: evil }] }, Slider: { label: evil }, Knob: { label: evil }, Switch: { label: evil }, Vessel: { label: evil }, Tile: { label: evil, drawing: "scan" }, Mark: { label: evil }, Steps: { steps: [{ id: "a", label: evil }] }, Path: { label: evil, d: "M0 0H9", box: [10, 10] }, WorkButton: { words: { ready: evil, working: evil, stopped: evil, done: evil } }, Timeline: { label: evil, pending: evil, steps: [{ id: "a", label: evil, draft: evil }] }, Prompt: { label: evil, placeholder: evil, value: evil, items: [{ id: "a", label: evil }] }, SpotMenu: { label: evil, items: [{ id: "a", label: evil, icon: "note" }] } };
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
