// The keyboard under real touches in a browser: every key of every board, how thumbs behave, swipes, emoji, and coming and going.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { nap, openPage } from "./page.mjs";

const { keyboards } = JSON.parse(readFileSync(new URL("../src/keyboard/layouts.json", import.meta.url), "utf8"));
const START = `
const { mountKeyboard } = await import("/src/keyboard/index.js");
document.body.innerHTML = '<div id="host"></div>';
window.host = document.getElementById("host"); host.style.cssText = "height:560px;width:390px"; window.sent = []; window.failSend = false;
window.put = async (options) => {
	window.keys?.destroy(); window.keys = await mountKeyboard(host, { onSend(text) { if (failSend) throw new Error("no"); sent.push(text); }, ...options }); keys.open();
	window.root = host.querySelector(".bs-keyboard").shadowRoot; window.field = root.querySelector("textarea");
	window.shown = () => root.querySelector(".page:not([hidden])"); window.key = (id) => shown().querySelector('button[data-key="' + id + '"]');
	for (let i = 0; i < 100 && getComputedStyle(root.querySelector(".surface")).opacity !== "1"; i++) await new Promise((done) => setTimeout(done, 20));
};`;
/** A phone with the keyboard open, and hands to use it. Each has a browser to itself. */
const on = (name, options, run) => test(name, async () => {
	const page = await openPage("/blank", { width: 390, height: 600, touch: true, calm: true });
	try {
		await page.run(START); await page.run(`await put(${JSON.stringify(options)})`);
		const touch = (type, ...touchPoints) => page.send("Input.dispatchTouchEvent", { type, touchPoints });
		const down = (p) => touch("touchStart", p), up = (p) => touch("touchEnd", p), move = (p) => touch("touchMove", p), tap = async (p) => { await down(p); await up(p); };
		const at = async (code, id = 1) => { const b = await page.run(`const b=(${code}).getBoundingClientRect();return{x:b.x,y:b.y,w:b.width,h:b.height}`); return { x: b.x + b.w / 2, y: b.y + b.h / 2, id }; };
		const point = (key, id) => at(`key(${JSON.stringify(key)})`, id);
		const until = async (code, what) => { for (let i = 0; i < 200; i++) { if (await page.run(`return ${code}`)) return; await nap(25); } assert.fail(`never: ${what ?? code}`); };
		await run({
			page, get: (code) => page.run(`return ${code}`), down, up, move, tap, at, point, until, touch,
			value: () => page.run("return field.value"), press: async (key) => tap(await point(key)),
			clear: (text = "") => page.run(`field.value=${JSON.stringify(text)};field.setSelectionRange(field.value.length,field.value.length)`),
			keys: () => page.run(`return [...shown().querySelectorAll(".hit")].filter((b) => !b.hidden).map((b) => { const cap = shown().querySelector('g[data-key="' + b.dataset.key + '"]'); return { id: b.dataset.key, label: b.getAttribute("aria-label"), inert: b.getAttribute("aria-disabled") === "true", text: (cap.classList.contains("emoji") ? cap.textContent : (cap.querySelector(".key-legend")?.textContent ?? "")).trim(), alt: cap.querySelector(".alternate")?.textContent }; })`),
			async swipe(word) {
				const stops = []; for (const letter of word) stops.push(await point(`Key${letter.toUpperCase()}`));
				await down(stops[0]);
				for (let i = 1; i < stops.length; i++) for (const t of [0.25, 0.5, 0.75, 1]) { await nap(12); await move({ id: 1, x: stops[i - 1].x + (stops[i].x - stops[i - 1].x) * t, y: stops[i - 1].y + (stops[i].y - stops[i - 1].y) * t }); }
				await up(stops.at(-1));
			},
		});
		assert.deepEqual(page.errors, []);
	} finally { await page.close(); }
});

const targets = { Letters: "letters", Symbols: "symbols", MoreSymbols: "symbols-2", Engineering: "engineering", Emoji: "emoji" }, routes = { letters: [], symbols: ["Symbols"], "symbols-2": ["Symbols", "MoreSymbols"], emoji: ["Emoji"], engineering: ["Symbols", "Engineering"] };
/** The phones as they are, and each that has pages of ours with those. The emoji panel has a test of its own. */
const boards = [...keyboards.map((it) => ({ ...it, added: false })), ...keyboards.filter((it) => it.added).map((it) => ({ ...it, name: `${it.name} and ours`, pages: [...it.pages, ...it.added].filter(({ page }) => !page.startsWith("emoji")), added: true }))];

describe("the keyboard", { concurrency: 3 }, () => {
for (const { id, name, pages = [], added } of boards) for (const wanted of ["letters", ...pages.map(({ page }) => page)]) on(`${name}, ${wanted}: every key types what it shows, changes page, or says it can't`, { layout: id, added }, async ({ keys, press, value, clear, get }) => {
	const now = () => get('shown().querySelector("svg").dataset.page');
	const reach = async () => { if (await now() === wanted) return; if (await now() !== "letters") await press("Letters"); for (const step of routes[wanted]) await press(step); assert.equal(await now(), wanted); };
	await reach();
	for (const { id: key, label, inert, text } of await keys()) {
		await reach(); await clear("ab"); await press(key);
		const typed = await value();
		assert.ok(label, `${key} has a name`);
		if (inert) assert.equal(typed, "ab", `${key} is out of use`);
		else if (key in targets) assert.equal(await now(), added && key === "Emoji" ? "emoji-keys" : targets[key], key);
		else if (key === "Shift") { assert.equal(typed, "ab"); await nap(320); await press("Shift"); }
		else assert.equal(typed, { Backspace: "a", Enter: "ab\n", Space: "ab ", Tab: "ab\t" }[key] ?? `ab${/^Key[A-Z]$/.test(key) ? text.toLowerCase() : text}`, key);
	}
});

for (const { id, name, pages = [], added } of [{ name: "Ours" }, ...boards]) {
	on(`${name}: thumbs, slips, holds, Shift and held page keys`, { layout: id, added }, async ({ page, down, up, move, tap, touch, point, press, value, clear, keys, get, until }) => {
		const a = await point("KeyA", 1), s = await point("KeyS", 2);
		for (const [first, second] of [[a, s], [s, a]]) { await clear(); for (let i = 0; i < 4; i++) { await down(a); await down(s); await up(first); await up(second); } assert.equal(await value(), "asasasas", "in the order they land"); }
		await clear(); await down(a); await move({ ...a, x: a.x + 30 }); await up({ ...a, x: a.x + 30 }); assert.equal(await value(), "a", "a quick slip keeps the key");
		await down(a); await nap(200); await move({ ...a, x: s.x }); await up({ ...a, x: s.x }); assert.equal(await value(), "as", "a slow slide picks another");
		await clear();
		const [low, high, left] = await get('[key("KeyA").getBoundingClientRect().bottom,key("KeyZ").getBoundingClientRect().top,key("KeyA").getBoundingClientRect().left]');
		await tap({ ...a, y: low + 0.5 }); await tap({ ...await point("KeyZ"), y: high - 0.5 }); await tap({ ...a, x: left - 6 }); assert.equal(await value(), "aza", "gaps belong to the nearest key");
		const { alt } = (await keys()).find((key) => key.id === "KeyA");
		await clear(); await down(a); await nap(520); await up(a); assert.equal(await value(), alt && [...alt].length === 1 ? alt : "a", "a hold types the mark in the corner");
		await clear("one two three four"); const back = await point("Backspace"); await down(back); await until('field.value==="one two "'); await up(back); const kept = await value(); await nap(300); assert.equal(await value(), kept);
		await clear("flow rate"); const space = await point("Space"); await down(space); await nap(200);
		for (const x of [14, 23.2, 32.4, 41.6]) { await move({ ...space, x: space.x - x }); await nap(45); }
		await touch("touchEnd"); assert.deepEqual(await get("[field.value,field.selectionStart]"), ["flow rate", 6]);
		if (await get('Boolean(key("Shift"))')) {
			await clear(); await press("Shift"); await down(a); await down(s); await up(a); await up(s); assert.equal(await value(), "As", "Shift is for one letter");
			const shift = await point("Shift", 3); await tap(shift); await tap(shift); assert.equal(await get('key("Shift").getAttribute("aria-label")'), "Shift, Caps Lock on");
			await tap(a); await tap(s); await tap(shift); await down(shift); await tap(a); await up(shift); assert.equal(await value(), "AsASA", "held, it is for the next key");
		}
		if (!id || pages.length) {
			await clear(); const symbols = await point("Symbols", 3), one = id ? "Digit1" : "KeyQ"; await tap(symbols); const p = await point(one); await press(id ? "Letters" : "Symbols");
			await down(symbols); await tap(p); await up(symbols); assert.equal(await value(), "1", "a held page key is for the next key");
			await press(id ? "Letters" : "Symbols");
		}
		await clear(); await page.run('key("KeyS").click()'); assert.equal(await value(), "s", "a screen reader can press it");
	});
	on(`${name}: swiped and suggested words`, { layout: id, added, suggest: true }, async ({ page, swipe, press, tap, at, until, value, clear, get }) => {
		await swipe("hello"); await until('field.value==="Hello"', "the first swipe");
		assert.ok(await get('root.querySelector(".words").getBoundingClientRect().bottom<=shown().querySelector("g[data-key=KeyQ] rect").getBoundingClientRect().top+1'), "the words fit above the keys");
		await swipe("people"); assert.equal(await value(), "Hello people"); await press("Backspace"); assert.equal(await value(), "Hello ", "the space before a word taken back stays"); await press("KeyA"); assert.equal(await value(), "Hello a", "so the next word stands alone");
		await press("Backspace"); await press("Backspace"); assert.equal(await value(), "Hello", "and goes like any other");
		for (const [key, left] of [["Period", "Hello."], ["Space", "Hello "]]) if (await get(`Boolean(key("${key}"))`)) {
			await clear(); await swipe("hello"); await swipe("people"); await press("Backspace"); await press(key); assert.equal(await value(), left, `${key} takes its place`);
		}
		await clear(); for (const letter of "HWLLO") await press(`Key${letter}`);
		assert.ok((await get('[...root.querySelectorAll(".words button")].map((b)=>b.textContent)')).includes("hello"));
		await tap(await at('[...root.querySelectorAll(".words button")].find((b)=>b.textContent==="hello")')); await until('field.value==="hello"', "the picked word");
		assert.equal(await get('[...root.querySelectorAll("[data-taken]")].filter((b)=>b.checkVisibility()).map((b)=>b.textContent).join()'), "hello", "it shows as taken");
		await until('![...root.querySelectorAll(".words button")].some((b)=>b.checkVisibility()&&b.textContent)', "the row to clear");
		assert.ok(await get('((deck)=>Math.abs(keys.heightFor(deck.width)-deck.height)<1)(root.querySelector(".deck").getBoundingClientRect())'), "it knows its height");
	});
}

on("Ours: emoji by grid and by search, and three pages of symbols", {}, async ({ press, tap, at, until, value, get }) => {
	await press("Emoji"); await until('root.querySelector(".emoji-grid .emoji-cell")'); await tap(await at('root.querySelector(".emoji-grid .emoji-cell")')); assert.equal(await value(), "😀");
	await press("Search"); for (const letter of "FIRE") await press(`Key${letter}`);
	assert.equal(await get('root.querySelector(".find input").value'), "fire"); assert.equal(await value(), "😀", "a search is not typed into the text");
	await tap(await at('root.querySelector(".find-results .emoji-cell")')); assert.equal(await value(), "😀🔥");
	await press("Symbols"); await press("Shift"); await press("KeyU"); assert.equal(await value(), "😀🔥≤"); await press("KeyW"); assert.equal(await value(), "😀🔥≤2", "a number follows");
});

on("Gboard and ours: every symbol of our own board can be typed", { layout: "gboard", added: true }, async ({ page, get, press, point, down, up, value, clear }) => {
	/** What each page shows, and what holding its keys types, as the keys are labelled. */
	const marks = async (ways) => {
		const found = new Set();
		for (const way of ways) {
			for (const key of way) await press(key);
			for (const label of await get('[...shown().querySelectorAll(".hit")].filter((b)=>b.checkVisibility()).map((b)=>b.getAttribute("aria-label"))'))
				for (const mark of label.split(", hold for ")) if ([...mark].length < 3 && !/^[a-z]$/i.test(mark)) found.add(mark);
			await press(await get('key("Letters")?"Letters":"Symbols"'));
		}
		return found;
	};
	const theirs = await marks([["Symbols"], ["Symbols", "Engineering"], ["Symbols", "MoreSymbols"]]);
	for (const key of ["Symbols", "Engineering", "PlusMinusSign", "Digit5", "Engineering"]) await press(key);
	const squared = await point("SuperscriptTwo"); await down(squared); await nap(520); await up(squared); assert.equal(await value(), "±5m²", "a digit follows, and a hold types the mark in the corner");
	await clear(); await page.run("await put({})"); const ours = await marks([["Symbols"], ["Symbols", "Shift"], ["Symbols", "Shift", "Shift"]]);
	assert.ok(ours.size > 80); assert.deepEqual([...ours].filter((mark) => !theirs.has(mark)), []);
});

on("Gboard and ours: every emoji, with search", { layout: "gboard", added: true, suggest: true }, async ({ clear, press, swipe, tap, at, until, get, value }) => {
	await swipe("hello"); await until('field.value==="Hello"', "the first swipe"); await clear("pipe");
	await press("Emoji"); await until('root.querySelector(".emoji-grid .emoji-cell")');
	assert.ok(await get('((grid,keys,icon)=>grid.height>120&&grid.bottom<=keys.top+1&&icon.width>8)(root.querySelector(".emoji-grid").getBoundingClientRect(),key("Search").getBoundingClientRect(),root.querySelector(".emoji-tabs svg use").getBoundingClientRect())'), "the grid ends above its keys, and has its icons");
	await press("Search"); await swipe("fire"); assert.deepEqual(await get('[root.querySelector(".find input").value,field.value]'), ["fire", "pipe"], "a search is not typed into the text");
	await tap(await at('root.querySelector(".find-results .emoji-cell")')); assert.equal(await value(), "pipe 🔥"); await press("KeyS"); assert.equal(await value(), "pipe 🔥s");
});

on("it sends, keeps the text when that fails, and types into a field of yours", {}, async ({ page, press, tap, at, value, get, until }) => {
	await press("KeyA"); await page.run("failSend=true"); await tap(await at('root.querySelector(".send")')); await until('!root.querySelector(".error").hidden');
	assert.equal(await get('root.querySelector(".error").textContent'), "Couldn’t send. Try again."); assert.equal(await value(), "a");
	await page.run("failSend=false"); await tap(await at('root.querySelector(".send")')); await until("sent.length"); assert.deepEqual(await get("sent"), ["a"]); assert.equal(await value(), "");
	await page.run('const mine=document.createElement("input");mine.id="mine";mine.inputMode="none";document.body.append(mine);window.heard=0;mine.addEventListener("input",()=>heard++);await put({input:mine,layout:"ios"})');
	await press("KeyB"); assert.deepEqual(await get('[document.getElementById("mine").value,heard]'), ["b", 1]);
});

on("it comes and goes, and leaves nothing behind", {}, async ({ page, press, value, get }) => {
	for (const { id } of [...keyboards, ...keyboards]) { await page.run(`await put({layout:"${id}",suggest:true})`); await press("KeyA"); assert.equal(await value(), "a", id); }
	assert.equal(await page.frames(), 0, "it rests");
	await page.run('host.style.cssText="height:520px;width:300px;margin:700px 0 900px 40px"');
	assert.ok(await get('((b,h)=>b.left>=h.left&&b.right<=h.right&&b.top>=h.top&&Math.abs(b.bottom-h.bottom)<1)(root.querySelector(".panel").getBoundingClientRect(),host.getBoundingClientRect())'), "it sits at the foot of its host");
	await page.run("keys.destroy();window.keys=undefined"); assert.equal(await get("host.childElementCount"), 0);
	assert.match(await get('import("/src/keyboard/index.js").then((k)=>k.mountKeyboard(host,{layout:"nope"})).then(()=>"",(e)=>e.message)'), /no layout "nope". There are ios/);
	assert.equal(await get("host.childElementCount"), 0);
});
});
