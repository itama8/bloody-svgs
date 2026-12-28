/** The two layers of text a liquid needs. Put the dots before them. The real, readable text stays in the control itself. */
export const twice = (html) => ["dry", "wet"].map((layer) => `<div class="bs-${layer}" aria-hidden="true">${html}</div>`).join("");
/** Shows dark text where it is dry and light text where it is wet. `path` is the liquid's outline. */
export function part(dry, wet, path) { wet.style.clipPath = `path("${path}")`; dry.style.clipPath = `path(evenodd, "M-50,-50H3000V900H-50Z${path}")`; }
/** Where the letters are in a layer of text, for `Dots.words`. */
export function wordsIn(layer, pad = 0) {
	const b = layer.getBoundingClientRect(), k = b.width / layer.offsetWidth || 1, range = document.createRange();
	range.selectNodeContents(layer);
	const found = [], walk = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT);
	const add = (q) => q.width && found.push([(q.left + q.width / 2 - b.left) / k, (q.top + q.height / 2 - b.top) / k, q.width / 2 / k + pad, Math.max(0, q.height / 2 / k - 4) + pad]);
	while (walk.nextNode()) { range.selectNodeContents(walk.currentNode); add(range.getBoundingClientRect()); }
	for (const it of layer.querySelectorAll("svg")) add(it.getBoundingClientRect());
	return found;
}
