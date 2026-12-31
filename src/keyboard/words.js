/* The word list, sorted for reading: once for the page, and shared by every keyboard on it.
 *
 *   const index = await wordIndex(text, own);        // in slices, so nothing on the page waits for it
 *   createSwipe(index, centres); createTyped(index, centres);
 *
 * Nothing here depends on where the keys are, and nobody changes it. A keyboard that learns a word keeps that to itself.
 */
const A = 97;
/** Longest a slice may hold up the page, in milliseconds. */
const slice = 5;

/** A word with its letters as 0 to 25, and `turns`: the same without doubles, which a swipe can't show. */
export function entryOf(word, common, id = -1) {
	const letters = [], turns = [], lower = word.toLowerCase();
	for (let i = 0; i < lower.length; i++) {
		const k = lower.charCodeAt(i) - A;
		if (k < 0 || k > 25) continue;
		if (letters[letters.length - 1] !== k) turns.push(k);
		letters.push(k);
	}
	return { word, common, id, letters, turns: turns.length === letters.length ? letters : turns };
}
/** Which group a swipe looks for a word in: by its first and last letter. */
export const ends = ({ turns }) => turns[0] * 26 + turns[turns.length - 1];

function* build(entries) {
	const byFirst = Array.from({ length: 26 }, () => []), byEnds = Array.from({ length: 676 }, () => []), listed = new Set();
	for (let i = 0; i < entries.length; i++) {
		const entry = entryOf(entries[i].word, entries[i].common, i);
		listed.add(entry.word.toLowerCase());
		if (entry.letters.length) { byFirst[entry.letters[0]].push(entry); byEnds[ends(entry)].push(entry); }
		if (i % 256 === 255) yield;
	}
	return { byFirst, byEnds, listed, size: entries.length };
}
/** The index at once, for a short list or a test. An index comes back as it is. */
export function indexNow(entries) {
	if (!Array.isArray(entries)) return entries;
	const work = build(entries);
	for (;;) { const { done, value } = work.next(); if (done) return value; }
}

function* parse(text) {
	const entries = [];
	for (let from = 0, n = 0; from < text.length; n++) {
		let to = text.indexOf('\n', from);
		if (to < 0) to = text.length;
		if (to > from && text[from] !== '#') {
			const space = text.lastIndexOf(' ', to);
			entries.push({ word: text.slice(from, space), common: Number(text.slice(space + 1, to)) });
		}
		from = to + 1;
		if (n % 256 === 255) yield;
	}
	return entries;
}
/** english.txt as `[{ word, common }]`. */
export function createWords(text) {
	const work = parse(text);
	for (;;) { const { done, value } = work.next(); if (done) return value; }
}

export const ownCommon = 165;
/** Lifts known words and adds new ones, keeping the list in order. */
export function withOwn(entries, own) {
	if (!own.length) return entries;
	const lift = new Map(own.map(word => [word.toLowerCase(), word]));
	const kept = entries.map(entry => {
		if (!lift.delete(entry.word.toLowerCase())) return entry;
		return { word: entry.word, common: Math.max(entry.common, ownCommon) };
	});
	for (const word of lift.values()) if (/^[A-Za-z']+$/.test(word)) kept.push({ word, common: ownCommon });
	return kept.sort((a, b) => b.common - a.common);
}

async function inSlices(work) {
	for (;;) {
		const end = performance.now() + slice;
		do { const { done, value } = work.next(); if (done) return value; } while (performance.now() < end);
		await new Promise(next => setTimeout(next));
	}
}
const kept = new Map();
/** The index of a list and a person's own words. The last few asked for are kept. */
export function wordIndex(text, own = []) {
	const key = own.join('\n');
	let found = kept.get(text);
	if (!found) { kept.set(text, found = { entries: inSlices(parse(text)), indexes: new Map() }); if (kept.size > 2) kept.delete(kept.keys().next().value); }
	const { entries, indexes } = found;
	if (!indexes.has(key)) {
		indexes.set(key, entries.then(list => inSlices(build(withOwn(list, own)))));
		if (indexes.size > 3) indexes.delete(indexes.keys().next().value);
	}
	return indexes.get(key);
}
