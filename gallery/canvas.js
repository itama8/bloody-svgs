// A small canvas like Sushi's, to try the controls together. The work in it is scripted. It takes the library as `bs`, so the
// same page runs here and in a Pi Roam plugin.
const css = `.cv{position:relative;height:100%;min-height:480px;overflow:hidden;font:15px/1.45 var(--bs-font);color:var(--bs-ink);background:light-dark(#f8f8f4,#14171b) radial-gradient(color-mix(in srgb,var(--bs-ink) 22%,transparent) 1px,transparent 1.3px) 0 0/24px 24px}
.cv .card{position:absolute;box-sizing:border-box;display:grid;place-content:center;justify-items:center;text-align:center;width:128px;height:76px;padding:8px;font:inherit;color:inherit;background:var(--bs-paper);border:1px solid var(--bs-rule);border-radius:13px;cursor:pointer}
.cv .card[aria-pressed=true]{outline:2px solid var(--bs-yours);outline-offset:2px}
.cv .card small{color:var(--bs-quiet)}
.cv .at{position:absolute}
.cv .ink{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:var(--bs-ink);stroke-width:2;pointer-events:none}
.cv .top{position:absolute;top:12px;left:12px;right:12px;display:flex;justify-content:center}
.cv .top>div{min-width:0;max-width:100%}
.cv .dock{position:absolute;inset:auto 0 0;height:calc(100% - 76px);pointer-events:none}`;

export function canvas(host, bs) {
	const root = document.createElement("div"), add = (className, to = root) => { const el = document.createElement("div"); el.className = className; to.append(el); return el; };
	root.className = "cv"; const sheet = new CSSStyleSheet(); sheet.replaceSync(css); document.adoptedStyleSheets.push(sheet);
	root.innerHTML = `<svg class="ink" aria-hidden="true"><path/></svg>`; host.append(root);
	const pipes = root.querySelector("path"), made = [], keep = (it) => { made.push(it); return it; };
	const cards = Object.fromEntries([["mh3", "MH-3", "98.20 m"], ["mh4", "MH-4", "97.65 m"], ["out", "Outfall", "96.90 m"]].map(([id, name, level]) => { const b = document.createElement("button"); b.type = "button"; b.className = "card"; b.innerHTML = `<b>${name}</b><small>${level}</small>`; b.setAttribute("aria-pressed", "false"); b.onclick = () => pick(id); root.append(b); return [id, b]; }));
	const names = { mh3: "MH-3", mh4: "MH-4", out: "Outfall" }, areaAt = add("at"), askAt = add("at"), area = keep(bs.mountArea(areaAt, { state: "working", label: "Sushi", words: "Checking the slopes", onPick(id) { const says = id === "keep" ? "Kept" : "Discarded"; state("line", "done", says); say(undefined, "done"); area.set({ state: "done", label: "Sushi", words: says, actions: [] }); } }));
	const others = keep(bs.mountCursors(root)), talkAt = document.createElement("div"), tasksAt = document.createElement("div");
	let picked, tool, later = [], entries = [{ id: "1", who: "Mei", yours: true, text: "Is the line below [[mh3]] steep enough?", about: [{ id: "mh3", label: "MH-3" }] }], tasks = [{ id: "line", label: "Outfall line", note: "Checking the slopes", state: "working" }, { id: "plan", label: "Weekly plan", note: "Monday", state: "later" }, { id: "table", label: "Pipe table", note: "84 pipes", state: "done" }];
	const wait = (ms, run) => later.push(setTimeout(run, ms));
	const talk = keep(bs.mountTalk(talkAt, { value: { entries, state: "working", words: "Checking the slopes" }, onShow: (id) => { box.open(null); pick(id); } }));
	const inbox = keep(bs.mountTasks(tasksAt, { value: tasks, onGo: () => box.open(null), onDone: (id) => state(id, "done", "Settled") }));
	const box = keep(bs.mountPrompt(add("dock"), { label: "Ask Sushi", placeholder: (items) => (items.length ? `Ask about ${items[0].label}…` : "Ask Sushi…"), rooms: [{ id: "talk", label: "Conversation", icon: "chat", content: talkAt }, { id: "tasks", label: "Tasks", icon: "tasks", content: tasksAt }], onItems: () => pick(undefined), onSend: send }));
	const tools = keep(bs.mountTools(add("", add("top")), { label: "Board", value: row(), onPick(id) { if (id === "mark" || id === "link") tool = tool === id ? undefined : id; if (id === "keys") { drawn = !drawn; box.useKeyboard(drawn ? { mount: bs.mountKeyboard, layout: "gboard", added: true, suggest: true } : null); } tools.set(row()); } }));
	let question, drawn = false;
	function row() { return [{ id: "note", label: "Note", icon: "note" }, { id: "block", label: "Block", icon: "block" }, { id: "mark", label: "Mark", icon: "draw", on: tool === "mark" }, { id: "link", label: "Link", icon: "link", on: tool === "link", off: !picked }, { id: "bin", label: "Delete", icon: "bin", off: !picked }, { id: "undo", label: "Undo", icon: "undo" }, ...(bs.mountKeyboard ? [{ id: "keys", label: "Our keys", icon: "table" }] : [])]; }
	function state(id, next, note) { tasks = tasks.map((it) => (it.id === id ? { ...it, state: next, note } : it)); inbox.set(tasks); const n = inbox.asks; box.badge("tasks", n ? `${n} ${n === 1 ? "thing needs" : "things need"} you` : null); }
	function say(entry, now, words) { if (entry) entries = [...entries, { id: String(entries.length + 1), ...entry }]; talk.set({ entries, state: now, words }); }
	function pick(id) { picked = picked === id ? undefined : id; if (!picked && tool === "link") tool = undefined; for (const [key, b] of Object.entries(cards)) b.setAttribute("aria-pressed", String(key === picked)); box.setItems(picked ? [{ id: picked, label: names[picked] }] : []); tools.set(row()); }
	function ask() {
		state("line", "ask", "Which pipe size?"); area.set({ state: "ask", words: "Which pipe size?" }); say({ who: "Sushi", text: "Below [[mh4]] either of two sizes works. I left the question there.", about: [{ id: "mh4", label: "MH-4" }] }, "ask", "Which pipe size?");
		question = bs.mountQuestion(askAt, { text: "Which size below MH-4?", why: "Both carry the flow.", choices: [{ id: "225", label: "225 mm" }, { id: "300", label: "300 mm", note: "0.4 m shallower" }], onAnswer(size) {
			state("line", "working", "Designing"); area.set({ state: "working", words: "Designing" }); say(undefined, "working", "Designing with your size");
			wait(1800, () => { question.destroy(); question = undefined; state("line", "ask", "A draft to look at"); say({ who: "Sushi", text: `Drafted with ${size} mm.`, note: "Not checked by an engineer." }, "ask", "Keep the draft?"); area.set({ state: "draft", label: "Draft", words: `${size} mm to the outfall`, actions: [{ id: "keep", label: "Keep" }, { id: "no", label: "Discard" }] }); });
		} });
	}
	function send(text, items) {
		say({ who: "Mei", yours: true, text, about: items }, "working", "Reading");
		wait(1600, () => say({ who: "Sushi", text: "This is a demo, so that is all I can say." }, "done"));
	}
	const place = () => {
		const w = root.clientWidth, narrow = w < 620, x = narrow ? [16, w - 144, w - 144] : [w / 2 - 290, w / 2 - 64, w / 2 + 162], y = narrow ? [130, 130, 250] : [170, 170, 170];
		Object.values(cards).forEach((b, i) => { b.style.left = `${x[i]}px`; b.style.top = `${y[i]}px`; });
		pipes.setAttribute("d", narrow ? `M144 168H${w - 144}M${w - 80} 206V250` : `M${x[0] + 128} 208H${x[1]}M${x[1] + 128} 208H${x[2]}`);
		areaAt.style.cssText = narrow ? `left:${x[1] - 12}px;top:118px;width:152px;height:220px` : `left:${x[1] - 14}px;top:156px;width:382px;height:104px`;
		askAt.style.cssText = narrow ? `left:16px;top:352px;width:${Math.min(300, w - 32)}px;z-index:1` : `left:${x[1] - 14}px;top:282px;width:300px;z-index:1`;
		area.fit();
		others.put([{ id: "arun", name: "Arun", x: x[0] + 60, y: y[0] + 92 }, { id: "sushi", name: "Sushi", x: x[1] + 40, y: y[1] + 50, does: "" }]);
	};
	const watch = new ResizeObserver(place); watch.observe(root);
	wait(2200, () => { others.set([{ id: "arun", name: "Arun", x: 60, y: 250 }, { id: "sushi", name: "Sushi", x: root.clientWidth - 150, y: 300, does: "" }]); ask(); });
	return { destroy() { watch.disconnect(); for (const id of later) clearTimeout(id); question?.destroy(); for (const it of made) it.destroy(); root.remove(); document.adoptedStyleSheets = document.adoptedStyleSheets.filter((it) => it !== sheet); } };
}
