import * as bs from "../../src/index.js";
import { loadKeyboard, mountKeyboard } from "../../src/keyboard/index.js";
import { add, ground } from "../stand.js";

export const wide = true;
export default (at) => {
	at.classList.add("column");
	const chat = document.createElement("div"), tasks = document.createElement("div"), stage = ground(at, 560); let entries = [];
	const talk = bs.mountTalk(chat, { value: entries }); bs.mountTasks(tasks, { value: [{ id: "a", label: "Outfall line", note: "Which pipe size?", state: "ask" }, { id: "b", label: "Survey", note: "Row 120 of 310", state: "working" }] });
	const say = (who, text, state) => { entries = [...entries, { id: String(entries.length), who, text, yours: who === "You" }]; talk.set({ entries, state }); };
	const box = bs.mountPrompt(stage, { label: "Ask Sushi", placeholder: "Ask Sushi…", items: [{ id: "a1", label: "Manhole A1" }], rooms: [{ id: "chat", label: "Conversation", icon: "chat", content: chat }, { id: "tasks", label: "Tasks", icon: "tasks", content: tasks }], onSend: (text) => new Promise((done) => { say("You", text, "working"); setTimeout(() => { say("Sushi", "🍣", "done"); done(); }, 1600); }) });
	const how = (layout) => ({ layout, added: layout === "gboard", suggest: true });
	for (const id of ["ios", "gboard"]) loadKeyboard(how(id)).catch(() => {});
	bs.mountNav(add(at), { label: "Keys", items: [["", "Your keys"], ["ios", "iPhone"], ["gboard", "Gboard"]].map(([id, label]) => ({ id, label })), onChange: (id) => box.useKeyboard(id ? { mount: mountKeyboard, ...how(id) } : null) });
};
