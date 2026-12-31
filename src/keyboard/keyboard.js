// A phone's keyboard, drawn. index.js says where its files are, and whole.js has them inside it.
// It types into its own field or one of yours, by touch, mouse and keys.
import { scope } from "../parts/host.js";
import { mountBoard } from "./board.js";
import { createLearner } from "./learn.js";
import { createSuggestions } from "./suggest.js";
import { wordIndex } from "./words.js";

export { suggestionHeight } from "./board.js";

export const about = {
	use: "Typing inside a demo, a canvas or a kiosk where the phone's own keyboard can't come up, or showing how something types on a particular phone.",
	avoid: "An ordinary form. The person's own keyboard knows their language and their words.",
	liquid: "None yet. The keys are ink, and what the person chose is in their colour.",
	options: {
		layout: '"ios", "gboard", "samsung", "swiftkey" or "sogou". Without it, a board of our own, with every emoji, emoji search and engineering symbols.',
		added: "true for pages of ours that the phone does not have: on Gboard, engineering symbols, and every emoji with search. Without it, the board is as the phone has it.",
		suggest: "true for swiped words, corrections and completions, in English. It fetches a list of 1 MB, and nothing typed leaves the page.",
		words: "Names and terms of yours to suggest, beside the English ones.",
		learned: "{ load, save } to keep the words a person uses between visits. Keyboards given the same one learn together. Without it they last until the page closes.",
		emoji: "{ load, save } to keep the emoji used last and the skin tone. For our own board, and Gboard with added.",
		input: "A field of yours to type into. The keyboard then hides its own, and leaves sending to you.",
		launcher: "A button of yours that opens and closes it. Without it, it brings its own.",
		haptic: "Milliseconds of vibration for each key, where the phone allows it.",
		onSend: "(text) => void or a promise, when Send is pressed. The field empties once it is done. Without it, the text is copied.",
		onSize: "(rect | null) => void, with the room it takes while it is open.",
		files: "Where the files of src/keyboard are, if your bundler moved them. A folder, ending in /, or (name) => an address or { text }, for names such as boards/ios.svg.",
	},
	handle: {
		open: "(focus = true) opens it.",
		close: "() closes it. The text stays.",
		setHaptic: "(ms) changes the vibration.",
		finishWord: "() counts the last word as used. Call it before you empty a field of yours.",
		refreshWords: "() reads a field of yours again, after you changed it.",
		heightFor: "(width) says how tall the keys are at that width, to make room before they come. In a host too short for its tallest page, a board is narrower than the host.",
	},
	example: 'import { mountKeyboard } from "bloody-svgs/keyboard";\nconst keys = await mountKeyboard(host, { layout: "gboard", suggest: true });   // host needs a height\nkeys.open();',
};

const learners = new WeakMap();
/** Keyboards given the same `learned` learn together. Apart, each would save over what the other learned. */
function learnerFor(learned) {
	if (!learned) return createLearner();
	if (!learners.has(learned)) learners.set(learned, createLearner(learned));
	return learners.get(learned);
}

const fetched = new Map();
/** One of the keyboard's files, as text. Fetched once for the page, and again only if that failed. */
function read(url) {
	if (!fetched.has(url)) fetched.set(url, fetch(url).then((got) => { if (!got.ok) throw new Error(`Keyboard: could not fetch ${url} (${got.status})`); return got.text(); }).catch((error) => { fetched.delete(url); throw error; }));
	return fetched.get(url);
}

const parsed = new Map();
/** The artwork a board needs, and `get` for the rest of its files. */
async function gather({ layout, added = false, files }) {
	const get = async (name) => { const at = typeof files === "function" ? files(name) : new URL(name, new URL(files, document.baseURI)); return at.text ?? read(new URL(at, document.baseURI).href); };
	const board = (name) => get(`boards/${name}.svg`);
	if (!layout) return { get, artwork: await board("plain") };
	const text = await get("layouts.json");
	if (!parsed.has(text)) parsed.set(text, JSON.parse(text));
	const { keyboards } = parsed.get(text), it = keyboards.find(({ id }) => id === layout);
	if (!it) throw new Error(`Keyboard: no layout "${layout}". There are ${keyboards.map(({ id }) => id).join(", ")}.`);
	const ours = added ? (it.added ?? []).map(({ page }) => page) : [], panel = ours.includes("emoji-keys");
	// The panel has every emoji, so the one screen of them that was drawn is not needed.
	const names = ["letters", ...(it.pages ?? []).map(({ page }) => page).filter((page) => !(panel && page === "emoji")), ...ours];
	const [artwork, ...drawn] = await Promise.all([panel ? board("plain") : undefined, ...names.map((name) => board(name === "letters" ? layout : `${layout}-${name}`))]);
	return { get, artwork, pages: Object.fromEntries(names.map((name, i) => [name, drawn[i]])) };
}
/** Fetches what a keyboard will need and gets its words ready, before anybody asks for it. Takes the options of mountKeyboard.
 * @param {{ layout?: "ios" | "gboard" | "samsung" | "swiftkey" | "sogou", added?: boolean, suggest?: boolean, words?: string[], files: string | URL | ((name: string) => string | URL | { text: string }) }} options
 * @returns {Promise<void>} */
export async function loadKeyboard(options) {
	const { get } = await gather(options);
	if (options.suggest) await wordIndex(await get("english.txt"), options.words);
}

/** Like the stage this waits, since it fetches its artwork first. `host` needs a height: the keyboard sits at its foot.
 * @param {Element} host
 * @param {{ layout?: "ios" | "gboard" | "samsung" | "swiftkey" | "sogou", added?: boolean, suggest?: boolean, words?: string[], learned?: { load(): any, save(kept: any): void }, emoji?: { load(): any, save(kept: any): void }, input?: HTMLInputElement | HTMLTextAreaElement, launcher?: HTMLElement, haptic?: number, onSend?: (text: string) => void | Promise<void>, onSize?: (rect: DOMRect | null) => void, files: string | URL | ((name: string) => string | URL | { text: string }) }} options
 * @returns {Promise<{ open(focus?: boolean): void, close(): void, setHaptic(ms: number): void, finishWord(): void, refreshWords(): void, heightFor(width: number): number, destroy(): void }>} */
export async function mountKeyboard(host, { layout, added = false, suggest = false, words = [], learned, emoji, input, launcher, haptic = 0, onSend, onSize, files }) {
	const { get, artwork, pages } = await gather({ layout, added, files });
	const s = scope(host, "keyboard", ".bs-keyboard{position:relative;height:100%}");
	const { launcherRect, haptics, destroy, ...handle } = mountBoard(s.el, {
		artwork, layout: pages && { id: layout, pages }, input, launcher, haptic, emojiMemory: emoji,
		loadEmoji: () => get("emoji.txt"),
		suggest: suggest ? createSuggestions(get("english.txt"), words, learnerFor(learned)) : undefined,
		...(onSend && { copyText: async (text) => onSend(text), unsent: "Couldn’t send. Try again." }), ...(onSize && { onReserve: onSize }),
	});
	return { ...handle, destroy() { destroy(); s.end(); } };
}
