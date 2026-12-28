// Reads the library and says what is in it. Everything comes from the code, so the catalogue can't drift from it.
import { readdirSync, readFileSync } from "node:fs";
import { art } from "../src/drawings/art.js";
import { css as motion, moves } from "../src/drawings/motion.js";
import { icons } from "../src/icons.js";
import { themes, tokens } from "../src/tokens.js";
import { boards, keyboards } from "./boards.mjs";

export const root = new URL("..", import.meta.url);
export const read = (path) => readFileSync(new URL(path, root), "utf8");
const camel = (name) => name.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());

export async function collect() {
	const controls = {};
	for (const file of readdirSync(new URL("src/components/", root)).sort()) {
		const all = await import(new URL(`src/components/${file}`, root)), name = camel(file.replace(".js", "")), parts = [...read(`src/components/${file}`).matchAll(/import \{([^}]+)\} from "\.\.\/parts\/([\w-]+)\.js"/g)].flatMap(([, names]) => names.split(",").map((n) => n.trim())).filter((n) => !["esc", "f", "clamp", "calm", "feel", "scope", "style"].includes(n));
		controls[name] = { mount: `mount${name}`, from: "bloody-svgs", source: `src/components/${file}`, parts, ...all.about, handle: { ...all.about.handle, destroy: "() takes it away and stops everything it started." } };
	}
	const stage = await import("../src/stage/index.js");
	controls.Stage = { mount: "mountStage", from: "bloody-svgs/stage", source: "src/stage/stage.js", parts: [], ...stage.about, handle: { destroy: "() takes it away." } };
	const keyboard = await import("../src/keyboard/index.js");
	controls.Keyboard = { mount: "mountKeyboard", from: "bloody-svgs/keyboard", source: "src/keyboard/keyboard.js", parts: [], ...keyboard.about, handle: { ...keyboard.about.handle, destroy: "() takes it away." } };
	const parts = {};
	for (const file of readdirSync(new URL("src/parts/", root)).sort()) {
		if (file === "index.js") continue;
		// A part is described by the comment above it.
		for (const [, says, kind, name] of read(`src/parts/${file}`).matchAll(/\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\nexport (?:async )?(class|function|const) (\w+)/g)) parts[name] = { kind: kind === "const" ? "value" : kind, source: `src/parts/${file}`, does: says.replace(/\s*\n\s*\*?\s*/g, " ").trim() };
	}
	return {
		about: "Everything in bloody-svgs, made by `npm run build` from the code. Read AGENTS.md first.",
		controls, parts,
		drawings: Object.fromEntries(Object.entries(art).map(([name, { shows, use, plays }]) => [name, { shows, use, plays, file: `svg/drawings/${name}.svg` }])),
		moves: Object.fromEntries(Object.entries(moves).map(([name, { does }]) => [`m-${name}`, does])),
		icons: Object.keys(icons),
		pictures: Object.fromEntries(readdirSync(new URL("svg/pictures/", root)).sort().map((file) => [file.replace(".svg", ""), `svg/pictures/${file}`])),
		objects: Object.fromEntries(readdirSync(new URL("src/stage/objects/", root)).sort().map((file) => { const it = JSON.parse(read(`src/stage/objects/${file}`)); return [file.replace(".json", ""), { file: `src/stage/objects/${file}`, holds: [...(it.things ?? []), ...(it.fluids ?? [])].map((x) => x.label) }]; })),
		keyboards: Object.fromEntries(keyboards().map(({ id, name, version, summary, pages = [], added = [], missing }) => [id, { name, version, summary, pages: ["letters", ...pages.map(({ page }) => page)], ...(added.length && { added: added.map(({ page }) => page) }), ...(missing && { missing }) }])),
		tokens: Object.fromEntries(Object.entries(tokens).map(([name, it]) => [`--bs-${name}`, it])),
		themes: Object.keys(themes),
	};
}

/** The colours of one scheme, as plain values, for a file that has no page around it. */
export const flat = (scheme) => (name) => { const v = tokens[name].value, two = /^light-dark\((.+), (.+)\)$/.exec(v); return two ? two[scheme === "dark" ? 2 : 1] : v; };

/** Every file `npm run build` writes. */
export async function files() {
	const out = { "catalogue.json": `${JSON.stringify(await collect(), null, "\t")}\n`, ...boards() }, light = flat("light"), dark = flat("dark");
	// The same files again, in the forms a package may hand to a build that makes one script. See whole.js beside each.
	const drawn = { plain: read("src/keyboard/boards/plain.svg"), ...Object.fromEntries(Object.entries(boards()).map(([path, svg]) => [path.slice(path.lastIndexOf("/") + 1, -4), svg])) };
	out["src/keyboard/boards.json"] = `${JSON.stringify(drawn, null, "\t")}\n`;
	out["src/stage/feel.json"] = `${JSON.stringify({ base64: readFileSync(new URL("src/stage/feel.wasm", root)).toString("base64") })}\n`;
	// The gallery is on a plain file host, which can't say which stands there are.
	out["gallery/stands.json"] = `${JSON.stringify(readdirSync(new URL("gallery/stands/", root)).sort().map((file) => file.replace(".js", "")))}\n`;
	const vars = (get) => ["ink", "yours", "paper"].map((n) => `--bs-${n}:${get(n)}`).join(";"), look = motion.split("\n").filter((line) => /^\.bs-art/.test(line) && !/later/.test(line)).join("\n");
	for (const [name, { shows, art: shapes }] of Object.entries(art)) {
		const still = shapes.replace(/<(?:path|circle|rect)[^>]*class="[^"]*\blater\b[^"]*"[^>]*\/>/g, (el) => (/m-write/.test(el) ? el : ""));
		out[`svg/drawings/${name}.svg`] = `<svg xmlns="http://www.w3.org/2000/svg" class="bs-art bs-file" width="248" height="248" viewBox="-7 -7 62 62" role="img" aria-label="${shows}">\n\t<style>\n.bs-file{${vars(light)}}\n@media (prefers-color-scheme:dark){.bs-file{${vars(dark)}}}\n${look}\n\t</style>${still.replace(/(?:--(?:ad|go-x|go-y|from|turn):[^;"]*;?)/g, "").replace(/ style=""/g, "")}\n</svg>\n`;
	}
	for (const [name, shapes] of Object.entries(icons)) out[`svg/icons/${name}.svg`] = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${shapes}</svg>\n`;
	return out;
}
