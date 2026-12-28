// npm run site: the gallery as a folder to host, in _site. The newest things come first, by when git first saw them.
import { execFileSync } from "node:child_process";
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { files, read, root } from "./collect.mjs";

const out = new URL("_site/", root), born = (path) => Number(execFileSync("git", ["log", "--diff-filter=A", "--format=%at", "--", path], { cwd: root, encoding: "utf8" }).trim().split("\n")[0]) || Infinity;
rmSync(out, { recursive: true, force: true });
for (const path of ["gallery", "src", "svg", "LICENSE", "NOTICE.md"]) cpSync(new URL(path, root), new URL(path, out), { recursive: true });
// Made afresh, so a push that forgot `npm run build` still shows what it brought.
for (const [path, text] of Object.entries(await files())) writeFileSync(new URL(path, out), text);
const catalogue = JSON.parse(readFileSync(new URL("catalogue.json", out), "utf8"));
for (const [kind, path] of [["controls", "source"], ["objects", "file"]]) catalogue[kind] = Object.fromEntries(Object.entries(catalogue[kind]).map((it) => [it, born(it[1][path])]).sort((a, b) => b[1] - a[1] || 0).map(([it]) => it));
writeFileSync(new URL("catalogue.json", out), JSON.stringify(catalogue));
// The address itself is the gallery.
writeFileSync(new URL("index.html", out), read("gallery/index.html").replace("<head>", '<head>\n<base href="gallery/">'));
console.log("The gallery is in _site");
