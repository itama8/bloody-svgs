// Everything here comes from catalogue.json, and arrange.js says where it goes. What is new goes first, so a new control, object, drawing or icon needs nothing in this file.
// ?all also shows what is left out, and ?examples shows every control by its own example.
import * as bs from "../src/index.js";
import { icons } from "../src/icons.js";
import { hand } from "../src/parts/index.js";
import { mountStage } from "../src/stage/index.js";
import { leftOut, order } from "./arrange.js";
import { mountPool } from "./pool.js";
import { add, example } from "./stand.js";

const json = async (path) => (await fetch(path)).json(), ask = new URLSearchParams(location.search), root = document.documentElement, $ = (id) => document.getElementById(id);
const [catalogue, stands] = await Promise.all([json("../catalogue.json"), json("./stands.json")]);
const shown = (kind) => Object.entries(catalogue[kind]).filter(([name]) => ask.has("all") || !leftOut[kind].includes(name));

// The wall. Each card is as tall as what is in it, and the grid closes up around them.
const wall = $("wall");
const measure = new ResizeObserver((all) => { for (const { target } of all) target.parentElement.style.gridRowEnd = `span ${Math.ceil((target.offsetHeight + 16) / 4)}`; });
async function card(name, code, fill, wide) {
	const el = document.createElement("section"), inside = add(el), title = document.createElement("h2"), stand = add(inside, "stand");
	el.className = "card"; el.id = name; title.textContent = name; inside.prepend(title); wall.append(el); measure.observe(inside);
	if (code) {
		const pre = document.createElement("pre"), show = document.createElement("button");
		pre.textContent = code; pre.hidden = true; show.className = "show"; show.type = "button"; show.innerHTML = bs.icon("code"); show.title = "Code"; show.setAttribute("aria-label", `Code for ${name}`); show.setAttribute("aria-expanded", "false");
		show.onclick = () => { pre.hidden = !pre.hidden; show.setAttribute("aria-expanded", String(!pre.hidden)); };
		title.append(show); inside.append(pre);
	}
	el.classList.toggle("is-wide", Boolean(wide));
	// One that breaks must not take the others with it.
	try { await fill(stand); } catch (error) { console.error(`${name}: ${error.stack ?? error}`); measure.unobserve(inside); el.remove(); return; }
	// A stand says for itself. For the rest, see whether it fits.
	if (wide === undefined && stand.scrollWidth > stand.clientWidth + 1) el.classList.add("is-wide");
}
const cards = [];
for (const [name, it] of shown("controls")) {
	// The stage's own cards are the objects below.
	if (name === "Stage") continue;
	const file = it.source.split("/").at(-1).replace(".js", "");
	// All asked for at once, so that no card waits for the one before it to be fetched.
	const coming = !ask.has("examples") && stands.includes(file) ? import(`./stands/${file}.js`) : undefined; coming?.catch(() => {});
	cards.push([name, async () => {
		const own = await coming;
		await card(name, it.example, own ? own.default : async (at) => {
			// Straight from its file, so it shows before anybody has added it to index.js.
			const from = name === "Keyboard" ? "../src/keyboard/index.js" : `../${it.source}`, box = add(at, "fill");
			box.style.minHeight = "120px"; if (/needs a height/.test(it.example)) box.style.height = "460px";
			await example(box, it.example, await import(from));
		}, own ? Boolean(own.wide) : undefined);
	}]);
}
for (const [name] of shown("drawings")) cards.push([name, () => card(name, `mountTile(host, { drawing: "${name}", label: "${name}" })`, (at) => { bs.mountTile(at, { drawing: name, label: name, quiet: true, size: 180 }); })]);
for (const [name, { file }] of shown("objects")) cards.push([name, () => card(name[0].toUpperCase() + name.slice(1), `await mountStage(host, { label: "${name}", scene: ${name} })`, async (at) => {
	const box = add(at, "fill"); box.style.cssText = "border-radius:16px;overflow:clip";
	await mountStage(box, { scene: await json(`../${file}`), label: name });
}, true)]);
// A sort keeps ties as they were, so new things stay in the catalogue's order: on the site, newest first.
const place = (name) => (Object.values(leftOut).flat().includes(name) ? order.length : order.indexOf(name));
cards.sort(([a], [b]) => place(a) - place(b));

// The pool, and the icons that work it.
const pool = mountPool($("pool"), "drop"), before = [], themes = ["", ...catalogue.themes];
const also = {
	moon() { const dark = root.dataset.scheme ? root.dataset.scheme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; root.dataset.scheme = dark ? "light" : "dark"; bs.repaint(); },
	drop() { root.dataset.bsTheme = themes[(themes.indexOf(root.dataset.bsTheme ?? "") + 1) % themes.length]; bs.repaint(); },
	code() { const all = [...document.querySelectorAll(".show")], open = all.some((b) => b.getAttribute("aria-expanded") === "false"); for (const b of all) if ((b.getAttribute("aria-expanded") === "true") !== open) b.click(); },
};
let now = "drop";
const tools = Object.keys(icons).map((name) => {
	const b = document.createElement("button"); b.type = "button"; b.className = "tool"; b.title = name; b.setAttribute("aria-label", name); b.innerHTML = bs.icon(name); $("icons").append(b);
	const use = (x, y) => {
		const next = name === "undo" ? (before.pop() ?? "undo") : name;
		if (name !== "undo" && now !== name) before.push(now);
		now = next; for (const [other, el] of tools) el.setAttribute("aria-pressed", String(other === now));
		also[name]?.(); pool.pour(next); if (x !== undefined) pool.splash(x, y, 1);
	};
	// Tap it, or carry it into the liquid and let go.
	hand(b, {
		down() {},
		move(h) { if (!h.dragged) return; b.classList.add("is-held"); b.style.transform = `translate(${h.x - h.x0}px,${h.y - h.y0}px) scale(1.5)`; const at = pool.box(); if (h.y < at.bottom) pool.splash(h.x - at.left, h.y - at.top, 0.3); },
		up(h, cancelled) { const at = pool.box(); b.classList.remove("is-held"); b.style.transform = ""; if (cancelled) return; if (!h.dragged) use(); else if (h.y < at.bottom) use(h.x - at.left, h.y - at.top); },
	}, new AbortController().signal);
	b.addEventListener("click", (e) => { if (e.detail === 0) use(); });
	return [name, b];
});
for (const [name, b] of tools) b.setAttribute("aria-pressed", String(name === now));
await pool.ready;
for (const [, make] of cards) await make();
root.dataset.ready = "";
