import { icon } from "../icons.js";
import { clamp, f } from "../parts/feel.js";
import { esc, scope } from "../parts/host.js";
import { Dots, Volume } from "../parts/liquid.js";
import { Spring } from "../parts/motion.js";

export const about = {
	use: "Where a person writes to an assistant, over the thing they are writing about. It is one object that grows to hold a room, such as a map or a menu, and a keyboard, and the draft is never lost on the way.",
	avoid: "A form, or a search box. Two on one page.",
	liquid: "Lies in Send once there is something to send, and churns while it is being sent.",
	options: {
		label: "What the field is for, for a screen reader.",
		placeholder: "What an empty field says. Or (items) => string, to name what is attached.",
		value: "The draft at the start.",
		rooms: "[{ id, label, icon?, content }]. `content` is an element of yours, which keeps its own height. With an icon it has a button. Without one, you open it.",
		items: "[{ id, label }], what the draft is about. Each shows as a word that can be taken off.",
		keyboard: '{ mount: mountKeyboard, …its options }, such as { mount: mountKeyboard, layout: "gboard", suggest: true }, to type on our keys. Without it, a person has their own.',
		onSend: "(text, items) => void or a promise. The field empties once it is done. If it fails, the draft stays and it says so.",
		onChange: "(text) => void, as the draft changes.",
		onItems: "(items) => void, when a person takes one off.",
		onRoom: "(id | null) => void, when a room opens or closes.",
		onMove: "(open) => void, from 0 to 1 as a room opens, to move the page behind along with it.",
	},
	handle: {
		set: "(text) changes the draft without calling onChange.",
		setItems: "(items) changes what is attached.",
		open: "(id | null) opens a room, or closes the one that is open.",
		peek: "(id | null) keeps a small room up whenever no other is open, to show how work is going.",
		badge: "(id, words | null) marks a room's button as needing you, and says so: 2 things need you.",
		compose: "() puts the caret in the field.",
		rest: "() makes it small again. The draft stays.",
		send: "() sends it, as the button does.",
		useKeyboard: "(options | null) changes the keys and answers with a promise. The draft and caret stay. null gives a person their own.",
		setHaptic: "(ms) changes the vibration of the keys, and is kept when they change.",
	},
	example: 'const box = mountPrompt(host, { label: "Ask Sushi", placeholder: "Ask Sushi…", rooms: [{ id: "map", label: "Map", icon: "map", content: map }], onSend: ask });   // host needs a height\nbox.setItems([{ id: "a1", label: "Manhole A1" }]);',
};
const REST = 52, GAP = 6, css = `.bs-prompt{position:relative;height:100%;pointer-events:none}
.bs-prompt .box{position:absolute;inset:auto 0 12px;margin-inline:auto;pointer-events:auto;overflow:clip;border-radius:26px;background:var(--bs-paper);border:1px solid var(--bs-rule);box-shadow:0 5px 22px #3a2e2817;box-sizing:content-box;will-change:transform}
.bs-prompt [hidden]{display:none!important}
.bs-prompt .rooms{position:absolute;inset:0 0 auto;overflow:clip}
.bs-prompt .room{position:absolute;bottom:0;left:50%;width:var(--wide);max-height:var(--most);overflow:auto;translate:-50% 0;opacity:0;visibility:hidden;transition:opacity .1s,visibility 0s .1s}
.bs-prompt .room.is-on{opacity:1;visibility:visible;transition:opacity .2s}
.bs-prompt .line{position:absolute;inset-inline:0;border-top:1px solid transparent}
.bs-prompt .has-room .line{border-color:var(--bs-rule)}
.bs-prompt textarea,.bs-prompt .glance{position:absolute;top:0;left:0;right:calc(var(--acts)*44px + 8px);height:${REST - 1}px;margin:0;padding:13px 4px 13px 20px;border:0;outline:0;background:none;color:inherit;font:16px/24px var(--bs-font);letter-spacing:0}
.bs-prompt textarea{width:auto;resize:none;overflow:hidden;white-space:nowrap}
.bs.bs-prompt textarea:focus-visible{outline:0}
.bs-prompt textarea::placeholder{color:var(--bs-quiet);opacity:1}
.bs-prompt .is-composing textarea{right:0;padding-right:20px;overflow-y:auto;white-space:pre-wrap}
.bs-prompt .is-composing{border-color:color-mix(in srgb,var(--bs-yours) 60%,var(--bs-rule))}
.bs-prompt .glance{visibility:hidden;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
.bs-prompt .box:not(.is-composing) .glance{visibility:visible}
.bs-prompt .box:not(.has-draft) .glance{color:var(--bs-quiet)}
.bs-prompt .box:not(.is-composing) textarea,.bs-prompt .box:not(.is-composing) textarea::placeholder{color:transparent;caret-color:transparent}
.bs-prompt .acts{position:absolute;right:4px;bottom:3px;display:flex}
.bs.bs-prompt .acts button{position:relative;display:grid;place-items:center;width:44px;height:44px;border-radius:22px;color:var(--bs-quiet);touch-action:manipulation}
.bs-prompt .acts button:focus-visible{outline-offset:-3px}
.bs.bs-prompt .acts button:hover:not(.send){background:var(--bs-well)}
.bs.bs-prompt .acts button[aria-expanded=true]{color:var(--bs-yours)}
.bs-prompt .acts i{position:absolute;top:8px;right:8px;width:9px;height:9px;border-radius:9px;background:var(--bs-ask-mid);box-shadow:0 0 0 2px var(--bs-paper)}
.bs-prompt .keyboard-launcher-art{width:25px}
.bs-prompt .send .bowl{position:absolute;inset:4px;border-radius:50%;background:var(--bs-well)}
.bs-prompt .send .bs-icon{position:relative}
.bs.bs-prompt .send:disabled{cursor:default}
.bs.bs-prompt .send.is-wet{color:var(--bs-on)}
.bs-prompt .send.is-wet .bs-icon{filter:drop-shadow(0 0 1px var(--bs-yours-edge)) drop-shadow(0 0 1.5px var(--bs-yours-edge))}
.bs-prompt .items{position:absolute;left:12px;right:calc(var(--acts)*44px + 12px);bottom:3px;display:flex;gap:6px;overflow:auto hidden;scrollbar-width:none;visibility:hidden;opacity:0}
.bs-prompt .is-composing .items{visibility:visible;opacity:1;transition:opacity .2s}
.bs.bs-prompt .items button{flex:none;display:flex;align-items:center;height:44px;max-width:100%;font-size:13px}
.bs-prompt .items span{padding:6px 11px;border-radius:16px;background:var(--bs-well);color:var(--bs-yours);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bs-prompt .items button:focus-visible{outline-offset:-3px}
.bs-prompt .wrong{position:absolute;left:20px;right:20px;color:var(--bs-ask);font-size:13px;margin:0}
.bs-prompt .keys{position:absolute;inset:auto 0 0}
.bs-prompt .keyhost{position:absolute;inset:0 ${GAP}px auto}`;

/** @typedef {{ id: string, label: string }} Item */
/** @typedef {typeof import("../keyboard/index.js").mountKeyboard} MountKeyboard */
/** @typedef {{ mount: MountKeyboard } & Omit<NonNullable<Parameters<MountKeyboard>[1]>, "input" | "launcher" | "onSend" | "onSize">} Keys */
/** `host` needs a height. The box sits at its foot and grows upward, over whatever is behind.
 * @param {Element} host
 * @param {{ label?: string, placeholder?: string | ((items: Item[]) => string), value?: string, rooms?: { id: string, label: string, icon?: string, content: HTMLElement }[], items?: Item[], keyboard?: Keys, onSend?: (text: string, items: Item[]) => void | Promise<void>, onChange?: (text: string) => void, onItems?: (items: Item[]) => void, onRoom?: (id: string | null) => void, onMove?: (open: number) => void }} [options]
 * @returns {{ set(text: string): void, setItems(items: Item[]): void, open(id: string | null): void, peek(id: string | null): void, badge(id: string, words: string | null): void, compose(): void, rest(): void, send(): Promise<void>, useKeyboard(options: Keys | null): Promise<void>, setHaptic(ms: number): void, destroy(): void }} */
export function mountPrompt(host, { label = "Write a message", placeholder = "Ask…", value = "", rooms = [], items = [], keyboard: first, onSend = () => {}, onChange = () => {}, onItems = () => {}, onRoom = () => {}, onMove = () => {} } = {}) {
	const s = scope(host, "prompt", css), { el } = s;
	el.innerHTML = `<section class="box" aria-label="${esc(label)}"><div class="rooms"></div><div class="line"><textarea rows="1" aria-label="${esc(label)}" autocomplete="off"></textarea><div class="glance" aria-hidden="true"></div><p class="wrong" role="alert" hidden></p><div class="items"></div><div class="acts"><button type="button" class="toggle" aria-label="Keyboard" hidden></button>${rooms.filter((it) => it.icon).map((it) => `<button type="button" data-room="${esc(it.id)}" aria-label="${esc(it.label)}" aria-expanded="false">${icon(it.icon)}</button>`).join("")}<button type="button" class="send" aria-label="Send" disabled><span class="bowl"></span>${icon("send")}</button></div></div><div class="keys"><div class="keyhost"></div></div></section>`;
	const $ = (css) => el.querySelector(css), box = $(".box"), top = $(".rooms"), row = $(".line"), input = $("textarea"), glance = $(".glance"), wrong = $(".wrong"), list = $(".items"), toggle = $(".toggle"), sendButton = $(".send"), bowl = $(".bowl"), under = $(".keys"), keyhost = $(".keyhost");
	const places = new Map(rooms.map(({ id, content }) => { const it = document.createElement("div"); it.className = "room"; it.inert = true; it.append(content); top.append(it); return [id, it]; }));
	const buttons = [...el.querySelectorAll("[data-room]")];
	let room = null, peeked = null, composing = false, keysUp = false, sending = false, seen = true;
	let keys, mounted = null, wanted = null, swapping = false, queue = Promise.resolve(), haptic;

	// One spring for each size. What is sent elsewhere halfway bends there, and does not start again.
	const size = { wide: new Spring(0, 0.4, 1), room: new Spring(0, 0.4, 1), line: new Spring(REST, 0.4, 1), keys: new Spring(0, 0.4, 1), open: new Spring(0, 0.4, 0) }, level = new Spring(0, 0.4, 0.8);
	// Send is a round bowl. Each place along it has its own floor.
	const R = 18, half = (x) => Math.sqrt(Math.max(0, R * R - (x - R) ** 2)), dots = new Dots(s, bowl, null), bowlful = new Volume((along, up) => [along, R + half(along) - up]);
	dots.words = [[R, R, 6, 5]];
	let moving = false, wet = true, told, drawn = "";
	// A size is written in whole pixels of the screen, and only when it changed. Each write lays out and paints again, and a
	// spring spends almost half its time on the last part of a pixel, which nobody sees.
	const whole = (it) => Math.max(0, it.x === it.to ? it.x : Math.round(it.x * devicePixelRatio) / devicePixelRatio);
	const there = (it) => it !== size.open && Math.abs(it.to - it.x) < 0.5 / devicePixelRatio && Math.abs(it.v) < 10;
	const wake = s.clock((dt) => {
		for (const it of Object.values(size)) if (it.step(dt) && there(it)) it.set(it.to);
		moving = Object.values(size).some((it) => it.x !== it.to);
		const [wide, high, line, below] = [size.wide, size.room, size.line, size.keys].map(whole), now = [wide, high, line, below].join();
		if (now !== drawn) {
			drawn = now;
			box.style.width = `${f(wide)}px`; box.style.height = `${f(high + line + below)}px`;
			top.style.height = `${f(high)}px`; row.style.height = `${f(line)}px`; row.style.bottom = under.style.height = `${f(below)}px`;
		}
		if (told !== size.open.x) onMove((told = size.open.x));
		if (!wet) return moving;
		const pours = level.step(dt);
		dots.stir(Math.min(0.5, Math.abs(level.v) * 0.12));
		const surface = 2 * R * (1 - clamp(level.x, 0, 1));
		sendButton.classList.toggle("is-wet", level.x > 0.6);
		wet = dots.step(dt, bowlful.set(2 * R, 24, (k) => { const h = half((k / 23) * 2 * R); return R + h - Math.max(surface, R - h); })) || pours;
		return wet || moving;
	});
	const keysAt = (wide) => keys.heightFor(wide - GAP * 2) + 8;
	const width = () => { const space = el.clientWidth - 2; return Math.max(0, Math.min(space - 14, space < 560 ? (composing || room ? space : space - 38) : room ? 640 : composing ? 600 : 400)); };
	function layout(jump = false) {
		const shown = room ?? peeked, wide = width();
		box.style.setProperty("--wide", `${wide}px`);
		box.classList.toggle("is-composing", composing); box.classList.toggle("has-room", shown !== null);
		for (const [id, it] of places) { it.classList.toggle("is-on", id === shown); it.inert = id !== shown; }
		for (const b of buttons) b.setAttribute("aria-expanded", String(b.dataset.room === room));
		let line = REST;
		if (composing) {
			// Measured at the width the words will settle at, not the one they have now.
			input.style.cssText = `right:auto;width:${wide}px;height:0;overflow:hidden`;
			const text = clamp(input.scrollHeight, REST - 1, 172);
			input.style.cssText = `height:${text}px`;
			wrong.style.top = `${text}px`;
			line = text + (wrong.hidden ? 0 : 24) + 48;
		} else { input.style.cssText = ""; input.scrollTop = 0; }
		const below = keysUp && keys ? keysAt(wide) : 0;
		if (below) keyhost.style.height = `${below}px`;
		// A room is never taller than what is left of the host. It scrolls instead.
		box.style.setProperty("--most", `${Math.max(96, el.clientHeight - line - below - 26)}px`);
		size.wide.to = wide; size.room.to = shown === null ? 0 : places.get(shown).offsetHeight; size.line.to = line; size.keys.to = below; size.open.to = room ? 1 : 0;
		if (jump) for (const it of Object.values(size)) it.set(it.to);
		wake();
	}
	function hint() {
		input.placeholder = typeof placeholder === "function" ? placeholder(items) : placeholder;
		const text = input.value.trim();
		// At rest one line says it all, and ends in dots if it is too long.
		glance.textContent = text.replace(/\s+/g, " ") || input.placeholder; box.classList.toggle("has-draft", text !== "");
		sendButton.disabled = !text || sending; sendButton.setAttribute("aria-label", sending ? "Sending" : "Send"); box.setAttribute("aria-busy", String(sending));
		level.to = text ? 1 : 0; dots.flow = sending && seen ? 0.3 : 0; wet = true;
		wake();
	}
	const clean = () => { wrong.hidden = true; wrong.textContent = ""; };
	const known = (id) => { if (id !== null && !places.has(id)) throw new RangeError(`Prompt has no room "${id}"`); return id; };
	function open(id) { if (known(id) === room) return; room = id; layout(); onRoom(id); }
	function compose() {
		if (!composing) { composing = true; if (keys && !keysUp) keys.open(false); layout(); }
		if (document.activeElement !== input) input.focus({ preventScroll: true });
	}
	function rest() {
		const had = room;
		composing = false; room = null;
		if (keysUp) keys.close();
		if (el.contains(document.activeElement)) /** @type {HTMLElement} */ (document.activeElement).blur();
		layout();
		if (had !== null) onRoom(null);
	}
	const write = (text) => { keys?.finishWord(); input.value = text; clean(); hint(); keys?.refreshWords(); layout(); };
	async function send() {
		const text = input.value.trim();
		if (!text || sending) return;
		sending = input.readOnly = true; clean(); hint();
		try {
			const answer = onSend(text, items);
			// Something that is done at once empties at once.
			if (answer?.then) await answer;
		} catch {
			if (s.signal.aborted) return;
			sending = input.readOnly = false; wrong.textContent = "Couldn’t send. Try again."; wrong.hidden = false; hint();
			composing ? layout() : compose();
			return;
		}
		if (s.signal.aborted) return;
		sending = input.readOnly = false; write(""); rest();
	}
	function showItems() {
		list.replaceChildren(...items.map((it) => {
			const b = document.createElement("button"), word = document.createElement("span");
			b.type = "button"; word.textContent = `${it.label} ×`; b.setAttribute("aria-label", `Remove ${it.label}`); b.append(word);
			s.on(b, "click", () => { items = items.filter((other) => other !== it); showItems(); input.focus({ preventScroll: true }); onItems(items); });
			return b;
		}));
		hint();
	}
	/* Our keys. Only they are replaced: the field stays, with its draft and its caret. What they learned stays too. */
	const kept = {}, keep = (name) => ({ load: () => kept[name] ?? null, save: (it) => { kept[name] = it; } });
	async function swap(want) {
		if (want !== wanted || want === mounted || s.signal.aborted) return;
		const { mount, ...rest } = want ?? {};
		if (want) {
			if (typeof mount !== "function") throw new TypeError("Prompt: keyboard needs { mount: mountKeyboard }, from bloody-svgs/keyboard");
			// Made once out of sight, which fetches it all, so the keys in use stay if that fails.
			(await mount(document.createElement("div"), { ...rest, suggest: false })).destroy();
			if (want !== wanted || s.signal.aborted) return;
		}
		const wasUp = keysUp || (composing && Boolean(want)), focused = document.activeElement === input, { selectionStart, selectionEnd, selectionDirection } = input;
		swapping = true;
		try {
			keys?.finishWord(); keys?.destroy(); keys = undefined; keyhost.replaceChildren();
			if (mount) keys = await mount(keyhost, { learned: keep("learned"), emoji: keep("emoji"), ...rest, ...(haptic !== undefined && { haptic }), input, launcher: toggle, onSize });
			if (s.signal.aborted) { keys?.destroy(); return; }
			mounted = want; keysUp = false;
			toggle.hidden = !want; el.style.setProperty("--acts", String(buttons.length + 1 + (want ? 1 : 0)));
			want ? input.setAttribute("inputmode", "none") : input.removeAttribute("inputmode");
			if (keys && wasUp && composing) { keysUp = true; keyhost.style.height = `${keysAt(width())}px`; keys.open(false); }
			if (focused) { input.focus({ preventScroll: true }); input.setSelectionRange(selectionStart, selectionEnd, selectionDirection); }
		} finally { swapping = false; }
		keys?.refreshWords();
		layout();
	}
	function onSize(rect) {
		if (swapping) return;
		// They can change height while open, when one page is taller than the last.
		if (keysUp === Boolean(rect) && (!rect || !keys || Math.abs(keysAt(width()) - size.keys.to) < 0.5)) return;
		keysUp = Boolean(rect); layout();
	}
	function useKeyboard(want) {
		wanted = want;
		const done = queue.then(() => swap(want)).catch((error) => { if (wanted === want) wanted = mounted; throw error; });
		queue = done.catch(() => {});
		return done;
	}

	s.on(input, "focus", compose);
	// The field can already have the caret with the keys put away, and then no focus comes.
	s.on(input, "click", () => { compose(); if (keys && !keysUp) keys.open(false); });
	s.on(input, "input", () => { clean(); hint(); layout(); onChange(input.value); });
	s.on(input, "keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } });
	s.on(box, "keydown", (e) => { if (e.key !== "Escape" || e.defaultPrevented) return; if (room !== null) open(null); else if (composing) rest(); else return; e.preventDefault(); });
	s.on(sendButton, "click", send);
	// A button must not take the caret from half a prompt.
	s.on(row, "pointerdown", (e) => { if (e.target.closest("button")) e.preventDefault(); });
	s.on(row, "mousedown", (e) => { if (e.target.closest("button")) e.preventDefault(); });
	s.on(toggle, "click", () => s.after(0, () => { if (composing) input.focus({ preventScroll: true }); else if (keysUp) compose(); }));
	for (const b of buttons) s.on(b, "click", () => open(room === b.dataset.room ? null : b.dataset.room));
	s.signal.addEventListener("abort", () => { wanted = null; keys?.destroy(); });
	el.style.setProperty("--acts", String(buttons.length + 1));
	input.value = value; showItems(); layout(true);
	// While it is moving, a new size bends it there instead of putting it there.
	s.resize(el, () => layout(!moving));
	for (const it of places.values()) s.resize(it, () => { if (it.classList.contains("is-on") && Math.abs(it.offsetHeight - size.room.to) > 0.5) layout(); });
	s.seen(el, (now) => { seen = now; hint(); });
	if (first) useKeyboard(first).catch((error) => console.warn("Prompt: could not load the keyboard, so a person has their own.", error));
	return {
		set(text) { if (text !== input.value) write(text); },
		setItems(next) { items = next; showItems(); },
		open, peek(id) { peeked = known(id); layout(); },
		badge(id, words) {
			const b = buttons.find((it) => it.dataset.room === known(id)), { label: name } = rooms.find((it) => it.id === id);
			if (!b) throw new RangeError(`Prompt has no button for "${id}"`);
			b.querySelector("i")?.remove(); b.setAttribute("aria-label", words ? `${name}, ${words}` : name);
			if (words) b.append(document.createElement("i"));
		},
		compose, rest, send, useKeyboard,
		setHaptic(ms) { haptic = ms; keys?.setHaptic(ms); },
		destroy: s.end,
	};
}
