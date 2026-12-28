import * as bs from "../src/index.js";
import { icons } from "../src/icons.js";
import { art } from "../src/drawings/art.js";
import { mountKeyboard } from "../src/keyboard/index.js";
import { mountStage } from "../src/stage/index.js";

const catalogue = await (await fetch("../catalogue.json")).json(), $ = (id) => document.getElementById(id), root = document.documentElement;
const add = (to, className = "", tag = "div") => { const el = document.createElement(tag); el.className = className; to.append(el); return el; };
bs.mountNav($("theme"), { label: "Theme", items: [{ id: "", label: "Clay" }, { id: "notepad", label: "Notepad" }], onChange(id) { root.dataset.bsTheme = id; bs.repaint(); } });
bs.mountNav($("scheme"), { label: "Light or dark", items: [{ id: "", label: "Yours" }, { id: "light", label: "Light" }, { id: "dark", label: "Dark" }], onChange(id) { root.dataset.scheme = id; bs.repaint(); } });

const list = [{ id: "ask", label: "Ask", icon: "chat" }, { id: "note", label: "Note", icon: "note" }, { id: "link", label: "Link", icon: "link" }, { id: "draw", label: "Draw", icon: "draw" }, { id: "task", label: "Task", icon: "tasks" }];
/** What stands under each name. The order is the order on the page. */
const stands = {
	Nav(at) {
		bs.mountNav(add(at), { label: "Places", items: [{ id: "canvas", label: "Canvas", icon: "canvas" }, { id: "files", label: "Files", icon: "files" }, { id: "sushi", label: "Sushi", icon: "chat" }, { id: "tasks", label: "Tasks", icon: "tasks", badge: true }, { id: "people", label: "People", icon: "people" }] });
		bs.mountNav(add(at), { label: "Show", items: [{ id: "all", label: "All" }, { id: "open", label: "Open" }, { id: "done", label: "Done" }] });
	},
	Menu(at) { at.style.minHeight = "300px"; at.style.alignItems = "start"; bs.mountMenu(add(at), { label: "Add", items: [["Note", "note", "N"], ["Table", "table", "T"], ["Picture", "picture", "P"], ["File", "files", "F"], ["Link", "link", "L"], ["Drawing", "draw", "D"], ["Question", "chat", "Q"]].map(([label, icon, key]) => ({ id: icon, label, icon, key })) }); },
	SpotMenu(at) { const el = add(at, "fill"); el.style.cssText = "height:300px;border-radius:18px;background:radial-gradient(color-mix(in srgb,var(--bs-ink) 24%,transparent) 1px,transparent 1.3px) 0 0/22px 22px"; bs.mountSpotMenu(el, { label: "Canvas", items: list }); },
	Slider(at) { bs.mountSlider(add(at, "fill"), { label: "Pace", value: 60, words: (v) => (v < 20 ? "Slow motion" : v < 42 ? "Easy" : v < 62 ? "Natural" : v < 85 ? "Brisk" : "Instant"), onChange: (pace) => bs.setFeel({ pace }) }); },
	Knob(at) {
		bs.mountKnob(add(at), { label: "Chaos", value: 55, onChange: (chaos) => bs.setFeel({ chaos }) });
		bs.mountKnob(add(at), { label: "Give", value: 1, max: 4, words: (v) => ["Rigid", "Tight", "Firm", "Soft", "Loose"][v], onChange: (give) => bs.setFeel({ give }) });
	},
	WorkButton(at) {
		const files = [["photos", "Site photos", "24 photos"], ["survey", "Survey", "310 rows"], ["notes", "Meeting notes", "Which date?"], ["budget", "Budget", "2 sheets"]], box = add(at, "fill");
		const steps = bs.mountSteps(box, { label: "Files", steps: files.map(([id, label]) => ({ id, label })) }), space = add(box); space.style.height = "14px";
		let done = 0, timer;
		const show = (state) => files.forEach(([id, , note], i) => { const now = i === Math.floor(done) && state !== "ready"; steps.set(id, i < Math.floor(done) ? (id === "notes" ? "ask" : "done") : now ? (state === "stopped" ? "stopped" : "now") : "wait", i < Math.floor(done) ? note : now ? (state === "stopped" ? "Stopped here" : "Reading") : ""); });
		const work = bs.mountWorkButton(box, { words: { ready: "Read the files", working: "Reading. Press to stop", stopped: "Stopped. Press to carry on", done: "Read. One question for you" }, onChange(state) {
			clearInterval(timer);
			if (state === "ready" || done >= files.length) done = 0;
			if (state === "working") timer = setInterval(() => { done = Math.min(files.length, done + 0.1); work.set({ progress: done / files.length }); show("working"); if (done >= files.length) clearInterval(timer); }, 120);
			show(state);
		} });
	},
	Mark(at) {
		at.style.cssText = "flex-direction:column;justify-content:center";
		const mark = bs.mountMark(add(at), { label: "Import" });
		bs.mountNav(add(at), { label: "State", items: [["working", "Working"], ["ask", "Needs you"], ["stopped", "Stopped"], ["done", "Done"]].map(([id, label]) => ({ id, label })), onChange: mark.set });
	},
	Vessel(at) {
		const travel = bs.mountVessel(add(at), { label: "Travel", value: 9, max: 20, words: (v) => `₹${v}k of ₹20k`, shape: "jar" });
		bs.mountVessel(add(at), { label: "Storage", value: 0.92, words: (v) => `${Math.round(v * 100)}% full`, shape: "tank", ask: true });
		bs.mountVessel(add(at), { label: "Day", value: 0.4, words: () => "3 of 8 hours", shape: "glass" });
		bs.mountSlider(add(at, "fill"), { label: "Travel", value: 9, max: 20, words: (v) => `₹${v}k`, onChange: (v) => travel.set(v, v > 18) });
	},
	Path(at) { const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]; bs.mountPath(add(at, "fill"), { label: "Day", d: "M20 92C70 92 70 30 130 34S200 104 250 84S320 20 380 26", box: [400, 120], max: 6, value: 2, words: (v) => days[v] }); },
	Timeline(at) {
		const box = add(at, "fill"), line = bs.mountTimeline(add(box), { label: "Site report", steps: [["a", "Write up the visit", "Draft 1"], ["b", "Who was there?"], ["c", "Shorter, please", "Draft 2"], ["d", "Add the photos"], ["e", "Now for the client", "Draft 3"], ["f", "Check the dates"]].map(([id, label, draft]) => ({ id, label, draft })), draft: "c" });
		box.style.cssText = "display:grid;gap:14px;min-width:0";
		const row = add(box, "stand");
		bs.mountNav(add(row), { label: "Look", items: ["moons", "stars", "comets", "pods", "prism"].map((id) => ({ id, label: id[0].toUpperCase() + id.slice(1) })), onChange: (look) => line.set({ look }) });
		bs.mountSwitch(add(row), { label: "An answer is on its way", onChange: (pending) => line.set({ pending }) });
	},
	Prompt(at) {
		const room = (html) => { const el = document.createElement("div"); el.style.padding = "18px 20px"; el.innerHTML = html; return el; };
		const map = room(bs.drawing("walk", { size: 190, label: "A route on a map" })), more = room("<b>Templates</b><p>Site report, meeting notes, weekly plan.</p>"); map.firstElementChild.style.margin = "auto";
		at.style.flexDirection = "column"; at.style.alignItems = "stretch";
		const stage = add(at); stage.style.cssText = "height:620px;border-radius:18px;background:radial-gradient(color-mix(in srgb,var(--bs-ink) 24%,transparent) 1px,transparent 1.3px) 0 0/22px 22px";
		const box = bs.mountPrompt(stage, { label: "Ask Sushi", placeholder: (items) => (items.length === 1 ? `Ask about ${items[0].label}…` : items.length ? `Ask about ${items.length} things…` : "Ask Sushi…"), items: [{ id: "a1", label: "Manhole A1" }], rooms: [{ id: "map", label: "Map", icon: "map", content: map }, { id: "more", label: "Templates", icon: "menu", content: more }], onSend: () => new Promise((done) => setTimeout(done, 1600)) });
		bs.mountNav(add(at), { label: "Keys", items: [["", "Your own"], ["ours", "Ours"], ["gboard", "Gboard"]].map(([id, label]) => ({ id, label })), onChange: (id) => box.useKeyboard(id ? { mount: mountKeyboard, layout: id === "ours" ? undefined : id, added: true, suggest: true } : null) });
	},
	Tools(at) {
		let items = [["note", "Note", "note"], ["block", "Block", "block"], ["mark", "Mark", "draw", false], ["link", "Link", "link", false], ["bin", "Delete", "bin", undefined, true], ["undo", "Undo", "undo"]].map(([id, label, icon, on, off]) => ({ id, label, icon, on, off }));
		const tools = bs.mountTools(add(at, "fill"), { label: "Board", value: items, onPick(id) { items = items.map((it) => (it.on === undefined ? it : { ...it, on: it.id === id && !it.on })); tools.set(items); } });
	},
	Talk(at) {
		const entries = [{ id: "1", who: "Mei", yours: true, text: "Is the line below MH-3 steep enough?", about: [{ id: "mh3", label: "MH-3" }] }, { id: "2", who: "Sushi", text: "From [[mh3]] to MH-4 it falls 1 in 210. It needs 1 in 180 to clean itself.", about: [{ id: "mh3", label: "MH-3" }], note: "Assumed the smallest pipe stays 225 mm." }], box = add(at, "fill");
		const talk = bs.mountTalk(add(box), { value: { entries, state: "working", words: "Checking MH-4 to the outfall" } });
		bs.mountNav(add(box), { label: "State", items: [["working", "Working"], ["ask", "Needs you"], ["stopped", "Stopped"], ["done", "Done"]].map(([id, label]) => ({ id, label })), onChange: (state) => talk.set({ entries, state, words: { working: "Checking MH-4 to the outfall", ask: "Which size below MH-4?", stopped: "Stopped at MH-4" }[state] }) });
	},
	Tasks(at) {
		let items = [["a", "Outfall line", "Which pipe size?", "ask"], ["b", "Survey", "Row 120 of 310", "working"], ["c", "Site report", "Who is it for?", "ask"], ["d", "Pump curve", "The file won't open", "stopped"], ["e", "Weekly plan", "Monday", "later"], ["f", "Pipe table", "84 pipes", "done"]].map(([id, label, note, state]) => ({ id, label, note, state }));
		const move = (state) => (id) => { items = items.map((it) => (it.id === id ? { ...it, state } : it)); tasks.set(items); }, tasks = bs.mountTasks(add(at, "fill"), { value: items, onLater: move("later"), onDone: move("done") });
	},
	Question(at) { bs.mountQuestion(add(at, "fill"), { text: "Which size below MH-4?", why: "Both carry the flow. The larger needs less slope.", choices: [{ id: "225", label: "225 mm" }, { id: "300", label: "300 mm", note: "0.4 m shallower" }], other: "Something else" }); },
	Area(at) {
		const box = add(at, "fill"), place = add(box); place.style.cssText = "position:relative;height:120px;margin:52px 8px 20px";
		const says = { draft: ["Draft", "Two manholes moved", [{ id: "keep", label: "Keep" }, { id: "no", label: "Discard" }]], live: ["Live", "Checks each new photo", []], old: [undefined, "The table changed", [{ id: "again", label: "Design again" }]], working: [undefined, "Row 120 of 310", []], ask: [undefined, "Two levels disagree", []], stopped: [undefined, "Row 120 of 310", []] };
		const look = (state) => ({ state, label: says[state][0], words: says[state][1], actions: says[state][2] }), area = bs.mountArea(place, look("draft"));
		bs.mountNav(add(box), { label: "State", items: Object.keys(says).map((id) => ({ id, label: { old: "Old", ask: "Ask" }[id] ?? id[0].toUpperCase() + id.slice(1) })), onChange: (id) => area.set(look(id)) });
	},
	Cursors(at) {
		const box = add(at, "fill"); box.style.cssText = "position:relative;height:190px;border-radius:18px;background:radial-gradient(color-mix(in srgb,var(--bs-ink) 24%,transparent) 1px,transparent 1.3px) 0 0/22px 22px";
		const others = bs.mountCursors(box, { value: [{ id: "mei", name: "Mei", x: 50, y: 30 }, { id: "sushi", name: "Sushi", x: 130, y: 110, does: "reading MH-4" }] });
		box.addEventListener("click", (e) => { const b = box.getBoundingClientRect(); others.set([{ id: "mei", name: "Mei", x: 50, y: 30 }, { id: "sushi", name: "Sushi", x: Math.min(b.width - 130, e.clientX - b.left), y: Math.min(b.height - 45, e.clientY - b.top), does: "reading here" }]); });
	},
	Tile(at) { bs.mountTile(add(at), { drawing: "scan", label: "Inventory" }); bs.mountTile(add(at), { drawing: "helper", label: "Helper" }); bs.mountTile(add(at), { drawing: "jars", label: "Savings", coming: true }); },
	Switch(at) { at.style.display = "block"; for (const [label, value] of [["Snap things into line", true], ["Show who is here", false], ["Show where fingers land", false]]) bs.mountSwitch(add(at), { label, value, onChange: (on) => label.includes("fingers") && prints.setEnabled(on) }); },
};
const prints = bs.mountTouchprints(document.body, { enabled: false });
const esc = (t) => t.replace(/[&<]/g, (c) => (c === "&" ? "&amp;" : "&lt;"));
for (const [name, stand] of Object.entries(stands)) {
	const it = catalogue.controls[name], box = add($("controls"), ["Nav", "Vessel", "Timeline", "Prompt"].includes(name) ? "wide" : "", "section");
	box.id = name; box.innerHTML = `<div><h3>${name === "WorkButton" ? "WorkButton, with Steps" : name}</h3><p>${esc(it.use)}</p></div><div class="stand"></div><details><summary>How to use it</summary><p><b>Not for:</b> ${esc(it.avoid)}</p><p><b>The liquid:</b> ${esc(it.liquid)}</p><dl>${Object.entries(it.options).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl><pre>${esc(it.example)}</pre></details>`;
	stand(box.querySelector(".stand"));
}
for (const [name, { shows }] of Object.entries(art)) { const box = add($("drawings")); bs.mountTile(box, { drawing: name, label: name }); add(box, "", "small").textContent = shows; }
$("pictures").innerHTML = Object.entries(catalogue.pictures).map(([name, file]) => `<img src="../${file}" alt="${name}">`).join("");
$("icons").innerHTML = Object.keys(icons).map((name) => `<div>${bs.icon(name)}<small>${name}</small></div>`).join("");
$("ink").innerHTML = Object.entries(catalogue.tokens).filter(([, t]) => t.value.includes("#")).map(([name, t]) => `<div><i style="background:var(${name})"></i><b>${name}</b><br>${t.means}</div>`).join("");
let keys, asked = 0;
const showKeyboard = async (layout) => {
	const mine = ++asked, next = document.createElement("div"); next.style.height = "100%";
	const made = await mountKeyboard(next, { layout: layout.replace("+", "") || undefined, added: layout.endsWith("+"), suggest: true });
	if (mine !== asked) return made.destroy();
	keys?.destroy(); $("keyboard").replaceChildren(next); keys = made; keys.open(false);
	const { missing } = catalogue.keyboards[layout] ?? {}; $("undrawn").textContent = missing ? `Not drawn: ${missing}` : "";
};
bs.mountNav(add($("layouts")), { label: "Keyboard", items: [["", "Ours"], ["ios", "iPhone"], ["gboard", "Gboard"], ["gboard+", "Gboard and ours"], ["samsung", "Samsung"], ["swiftkey", "SwiftKey"], ["sogou", "Sogou"]].map(([id, label]) => ({ id, label })), onChange: showKeyboard });
await showKeyboard("");
let stage;
const showObject = async (name) => { const scene = await (await fetch(`../src/stage/objects/${name}.json`)).text(); stage?.destroy(); stage = undefined; stage = await mountStage($("stage"), { scene, label: name }); };
bs.mountNav(add($("which")), { label: "Object", items: Object.keys(catalogue.objects).map((id) => ({ id, label: id[0].toUpperCase() + id.slice(1) })), value: "pool", onChange: showObject });
await showObject("pool");
root.dataset.ready = "";
