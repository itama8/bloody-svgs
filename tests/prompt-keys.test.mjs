// The prompt with our keys under it, by touch: they fit, they type, and changing them halfway loses nothing.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { nap, openPage } from "./page.mjs";

describe("the prompt on our keys", { concurrency: true }, () => {
for (const [name, first, second] of [["ours, then Gboard", {}, { layout: "gboard", added: true }], ["Gboard, then an iPhone's", { layout: "gboard", added: true }, { layout: "ios" }]]) test(name, async () => {
	const page = await openPage("/blank", { width: 390, height: 700, touch: true });
	try {
		await page.run(`const {mountPrompt}=await import("/src/index.js");window.mk=(await import("/src/keyboard/index.js")).mountKeyboard;document.body.innerHTML='<div id=host></div>';host.style.height="700px";window.sent=[];window.now=mountPrompt(host,{label:"Ask",keyboard:{mount:mk,...${JSON.stringify({ ...first, suggest: true })}},onSend:(t)=>{sent.push(t)}});window.field=host.querySelector("textarea");window.root=()=>host.querySelector(".bs-keyboard").shadowRoot;window.key=(id)=>root().querySelector('.page:not([hidden]) button[data-key="'+id+'"]')`);
		const until = async (code) => { for (let i = 0; i < 200; i++) { if (await page.run(`return ${code}`).catch(() => false)) return; await nap(25); } assert.fail(`never: ${code}`); };
		const at = (code) => page.run(`const b=(${code}).getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]`), tap = async (code) => page.tap(...(await at(code)));
		const rests = async () => { for (const end = Date.now() + 10000; await page.frames(250); ) assert.ok(Date.now() < end, "never comes to rest"); };
		const press = async (...ids) => { for (const id of ids) await tap(`key("${id}")`); }, value = () => page.run("return field.value");
		// The box makes the room the keys take, and stays inside its host.
		const fits = async () => { await rests(); assert.deepEqual(await page.run('const [box,line,deck]=[host.querySelector(".box"),host.querySelector(".line"),root().querySelector(".deck")].map((e)=>e.getBoundingClientRect());return [Math.round(deck.top-line.bottom),Math.abs(box.bottom-deck.bottom)<=2,box.top>=0,box.left>=0&&box.right<=390]'), [8, true, true, true]); };
		await until('!host.querySelector(".toggle").hidden'); await rests();
		await tap("field"); await until('host.querySelector(".toggle").getAttribute("aria-expanded")==="true"'); await fits();
		await press("KeyO", "KeyK"); assert.equal((await value()).toLowerCase(), "ok"); assert.equal(await page.run("return document.activeElement===field&&field.inputMode"), "none");
		// Keys put away: the draft can still be typed at, and touching the field brings them back.
		await tap('host.querySelector(".toggle")'); await rests(); assert.deepEqual(await page.run('return [host.querySelector(".keys").offsetHeight,document.activeElement===field]'), [0, true]);
		await tap("field"); await fits();
		await page.run('now.set("half a prompt");field.setSelectionRange(4,4);window.was=field');
		await page.run(`await now.useKeyboard({mount:mk,...${JSON.stringify({ ...second, suggest: true })}})`); await fits(); await press("KeyS");
		assert.deepEqual(await page.run("return [field.value,field.selectionStart,host.querySelector('textarea')===was,document.activeElement===field]"), ["halfs a prompt", 5, true, true]);
		// One that isn't there is refused, and the keys in use stay.
		await assert.rejects(page.run('await now.useKeyboard({mount:mk,layout:"abacus"})'), /no layout "abacus"/); await press("KeyS"); assert.equal(await value(), "halfss a prompt");
		await tap('host.querySelector(".send")'); await rests(); assert.deepEqual(await page.run('return [sent,field.value,host.querySelector(".keys").offsetHeight]'), [["halfss a prompt"], "", 0]);
		// Chosen twice in a hurry, the last one wins.
		await page.run('const a=now.useKeyboard({mount:mk,layout:"samsung"}),b=now.useKeyboard(null);await Promise.all([a,b])'); assert.deepEqual(await page.run('return [host.querySelector(".toggle").hidden,field.getAttribute("inputmode"),host.querySelectorAll(".bs-keyboard").length]'), [true, null, 0]);
		await page.run('window.late=now.useKeyboard({mount:mk,layout:"ios"});now.destroy();await late'); await nap(100); assert.equal(await page.run("return host.childElementCount"), 0); assert.deepEqual(page.errors, []);
	} finally { await page.close(); }
});
});
