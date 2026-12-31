// The keyboard without a page: what each key types, how swipes and slips are read, emoji search, and every drawn board.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createEmojiSearch, parseEmoji, withTone } from "../src/keyboard/emoji.js";
import { createLearner, reorder } from "../src/keyboard/learn.js";
import { createSuggestions, createTyped, withOwn } from "../src/keyboard/suggest.js";
import { createSwipe, createWords } from "../src/keyboard/swipe.js";
import { wordIndex } from "../src/keyboard/words.js";
import { createPhoneKeyboardTyping, wordStart } from "../src/keyboard/typing.js";

const read = (path) => readFile(new URL(`../src/keyboard/${path}`, import.meta.url), "utf8");
const selection = { value: 'abc', start: 1, end: 2 };

test('keyboard modes and Shift determine the next key value', () => {
	const typing = createPhoneKeyboardTyping();
	typing.activate('Shift', selection);
	assert.equal(typing.keyValue('KeyQ'), 'Q');
	assert.deepEqual(typing.activate('KeyQ', selection), {
		type: 'replace', text: 'Q', start: 1, end: 2,
	});
	assert.equal(typing.keyValue('KeyQ'), 'q');
	assert.equal(typing.supportsHold('KeyQ', '1'), true);
	assert.equal(typing.activate('KeyQ', selection, { held: true, alternate: '1' }).text, '1');

	typing.activate('Symbols', selection);
	assert.equal(typing.keyValue('KeyQ'), '1');
	assert.equal(typing.supportsHold('KeyO', '9'), false, 'a letter\'s own alternate stays on the letters');
	assert.equal(typing.activate('KeyW', selection, { held: true, alternate: '2' }).text, '²');
	typing.activate('Emoji', selection);
	assert.equal(typing.keyValue('KeyQ'), undefined);
	typing.activate('Symbols', selection);
	assert.equal(typing.mode, 'letters', 'ABC leaves the emoji for the letters');
	assert.equal(createPhoneKeyboardTyping().mode, 'letters');
});

test('rapid Shift taps lock capitals until Shift is tapped again', () => {
	const typing = createPhoneKeyboardTyping();
	const shift = now => typing.activate('Shift', selection, { now });
	shift(0);
	shift(301);
	assert.equal(typing.shift, 'off');

	shift(500);
	shift(650);
	assert.equal(typing.shift, 'locked');
	assert.equal(typing.activate('KeyA', selection).text, 'A');
	assert.equal(typing.activate('KeyB', selection).text, 'B');
	typing.activate('Symbols', selection);
	assert.equal(typing.activate('KeyA', selection).text, '@');
	assert.equal(typing.activate('KeyC', selection).text, 'C');
	shift(900);
	assert.equal(typing.activate('KeyD', selection).text, 'd');
});

test('the symbol pages have the reference key order, and go on to digits or back to letters', () => {
	const typing = createPhoneKeyboardTyping();
	const activate = id => typing.activate(id, selection);
	const row = ids => Array.from(ids, letter => typing.keyValue('Key' + letter)).join('');
	activate('Symbols');
	assert.equal(row('QWERTYUIOP'), '1234567890');
	assert.equal(row('ASDFGHJKL') + typing.keyValue('SymbolExtra'), '@#₹_&-+()/');
	assert.equal(row('ZXCVBNM'), '*"\x27:;!?');
	assert.equal(Array.from('QWERTYUIOP', letter => activate('Key' + letter).text).join(''), '1234567890');
	assert.equal(typing.mode, 'symbols');
	assert.equal(activate('Space').text, ' ');
	assert.equal(activate('Enter').text, '\n');
	activate('Backspace');
	assert.equal(typing.mode, 'symbols');

	activate('Shift');
	assert.equal(row('QWERTYUIOP'), '±×÷=≈≠≤≥√∞');
	assert.equal(row('ASDFGHJKL') + typing.keyValue('SymbolExtra'), '°²³ØΔπµΩθΣ');
	assert.equal(row('ZXCVBNM'), '%′½∠→↑ρ');
	activate('Shift');
	assert.equal(row('QWERTYUIOP'), '~`|•√π÷×§Δ');
	assert.equal(row('ASDFGHJKL') + typing.keyValue('SymbolExtra'), '€¥$¢^°={}\\');
	assert.equal(row('ZXCVBNM'), '%©®™✓[]');
	assert.equal(typing.keyValue('Period'), '>');
	assert.deepEqual(activate('Comma'), { type: 'replace', text: '<', start: 1, end: 2 });
	assert.equal(typing.mode, 'symbols', 'a number follows <');

	activate('Shift');
	activate('Shift');
	activate('Shift');
	assert.equal(activate('SymbolExtra').text, '/');
	assert.equal(typing.mode, 'letters');
	assert.equal(typing.keyValue('SymbolExtra'), undefined);

	// The page after each key of a measurement, so "≤ 1.2 m²" needs no extra trips.
	const after = (page, id, value, held) => {
		const keys = createPhoneKeyboardTyping();
		for (let i = 0; i <= page; i++) keys.activate(i ? 'Shift' : 'Symbols', selection);
		keys.activate(id, { value, start: value.length, end: value.length }, { held });
		return keys.mode;
	};
	assert.equal(after(1, 'KeyU', 'cover '), 'symbols');
	assert.equal(after(0, 'Period', '1'), 'symbols');
	assert.equal(after(0, 'Period', 'end'), 'letters');
	assert.equal(after(0, 'Space', '1.2'), 'symbols');
	assert.equal(after(0, 'Space', 'costs 5.'), 'letters');
	assert.equal(after(1, 'KeyS', '1.2 ', true), 'letters');
});

test('emoji search finds what a word means, and the list keeps its shape', async () => {
	const groups = parseEmoji(await read('emoji.txt'));
	const search = createEmojiSearch(groups), first = query => search(query)[0]?.char;
	assert.equal(groups.length, 9);
	for (const [query, char] of [['thumbs', '👍'], ['heart', '❤️'], ['Party pop', '🎉'], ['check', '✅'], ['flags india', '🇮🇳'], ['construction', '🚧']])
		assert.equal(first(query), char, query);
	assert.deepEqual(search('zzq'), []);
	assert.deepEqual(search(' '), []);
	const all = groups.flatMap(group => group.emoji);
	assert.ok(all.some(({ char }) => char === '#️⃣'), 'the # key is not a comment');
	const one = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
	for (const { char, tones } of all) for (const shown of tones ? [char, withTone(char, '🏽')] : [char])
		assert.equal([...one.segment(shown)].length, 1, shown);
});

test('Backspace deletes a selection or a whole grapheme, and Enter adds a line', () => {
	const typing = createPhoneKeyboardTyping();
	assert.deepEqual(typing.activate('Backspace', selection), {
		type: 'replace', text: '', start: 1, end: 2,
	});
	const value = 'x👨‍👩‍👧‍👦';
	assert.deepEqual(typing.activate('Backspace', { value, start: value.length, end: value.length }), {
		type: 'replace', text: '', start: 1, end: value.length,
	});
	assert.equal(typing.supportsHold('Backspace'), true);
	assert.equal(typing.supportsHold('Enter'), false);
	assert.deepEqual(typing.activate('Enter', selection), {
		type: 'replace', text: '\n', start: 1, end: 2,
	});
});

test('held Backspace steps back over words, marks, spaces and line breaks', () => {
	const steps = value => {
		const seen = [];
		for (let at = value.length; at > 0; at = wordStart(value, at)) seen.push(value.slice(0, at));
		return seen;
	};
	assert.deepEqual(steps('Keep 1.2 m, don\'t...'), [
		'Keep 1.2 m, don\'t...', 'Keep 1.2 m, don\'t', 'Keep 1.2 m, ', 'Keep 1.2 m', 'Keep 1.2 ', 'Keep ',
	]);
	assert.deepEqual(steps('one\n  two'), ['one\n  two', 'one\n  ', 'one\n', 'one']);
	assert.equal(wordStart('', 0), 0);
	assert.equal(wordStart('\nx', 0), 0);
	assert.equal(wordStart('a 👨‍👩‍👧‍👦', 'a 👨‍👩‍👧‍👦'.length), 2);
});


const words = createWords(await read('english.txt'));
const centres = {};
for (const [row, letters, indent] of [[0, 'qwertyuiop', 0], [1, 'asdfghjkl', .5], [2, 'zxcvbnm', 1.5]])
	[...letters].forEach((letter, i) => { centres[letter] = [i + indent, row * 1.45]; });

test('swipes through the letters read as the word', () => {
	const swipe = createSwipe(words, centres);
	// Corners cut a little short of the key, as a moving thumb does.
	const path = word => [...word].flatMap((letter, i, all) => {
		const [x, y] = centres[letter], [px, py] = centres[all[i - 1] ?? letter];
		const end = i === 0 || i === all.length - 1 ? 0 : Math.min(.3, .4 / (Math.hypot(x - px, y - py) || 1));
		const to = [x + (px - x) * end, y + (py - y) * end];
		return [.33, .66, 1].map(t => [px + (to[0] - px) * t, py + (to[1] - py) * t]);
	});
	for (const word of ['the', 'check', 'press', 'slope', 'gradient', 'people', 'as', 'we'])
		assert.equal(swipe.read(path(word))[0].word, word);
	// Words from the person's own work beat commoner ones that run along the same line.
	assert.equal(swipe.read(path('pipes'))[0].word, 'press');
	const own = createSwipe(withOwn(words, ['manhole', 'pipes', 'Omakase']), centres);
	assert.equal(own.read(path('manhole'))[0].word, 'manhole');
	assert.equal(own.read(path('pipes'))[0].word, 'pipes');
	assert.equal(own.read(path('omakase'))[0].word, 'Omakase');
	assert.deepEqual(swipe.read([[0, 0]]), []);
});

test('tapped letters suggest the word meant, or the one being typed', () => {
	const typed = createTyped(words, centres);
	const guesses = text => typed.read(text, 3).map(entry => entry.word);
	for (const [slip, word] of [['teh', 'the'], ['hwllo', 'hello'], ['gradiet', 'gradient'], ['dont', "don't"], ['peolpe', 'people'], ['gradi', 'gradient']])
		assert.ok(guesses(slip).includes(word), `${slip}: ${guesses(slip)}`);
	assert.equal(guesses('pipe')[0], 'pipe');
});

test('learning favours words kept, picked and used after the same word, and survives a reload', () => {
	let saved = null;
	const learner = createLearner({ save: profile => { saved = JSON.parse(JSON.stringify(profile)); } });
	const found = [{ word: 'tablet', score: 5 }, { word: 'table', score: 4.4 }];
	const best = (from, previous) => reorder(found, from, previous)[0].word;
	assert.equal(best(learner, 'pipe'), 'tablet');
	learner.note({ word: 'tablet', words: ['tablet'], outcome: 'removed' });
	assert.equal(saved, null, 'a word taken back teaches nothing');
	learner.note({ word: 'table', words: ['tablet', 'table'], previous: 'pipe', outcome: 'picked' });
	assert.equal(best(learner, 'pipe'), 'table');
	assert.equal(best(createLearner({ load: () => saved }), 'pipe'), 'table');
	learner.on = false;
	assert.equal(best(learner, 'pipe'), 'tablet');
});

test('a word missing from the list is offered after two uses', async () => {
	const suggest = createSuggestions('the 200\nchart 120\n', [], createLearner());
	await suggest.ready;
	suggest.layout(centres);
	suggest.note({ word: 'Chainmap', words: [], outcome: 'typed' });
	assert.ok(!suggest.typed('chainm').includes('Chainmap'));
	suggest.note({ word: 'Chainmap', words: [], outcome: 'typed' });
	assert.equal(suggest.typed('chainm')[0], 'Chainmap');
});

test('keyboards that share a learner learn from each other, until one is gone', async () => {
	const learner = createLearner(), [one, two, gone] = [0, 1, 2].map(() => createSuggestions('the 200\nchart 120\n', [], learner));
	for (const it of [one, two, gone]) { await it.ready; it.layout(centres); }
	gone.destroy();
	for (let i = 0; i < 2; i++) one.note({ word: 'Chainmap', words: [], outcome: 'typed' });
	assert.equal(two.typed('chainm')[0], 'Chainmap');
	assert.ok(!gone.typed('chainm').includes('Chainmap'));
});

test('keyboards share one word list, read in slices, and keep what they learn to themselves', async () => {
	const text = await read('english.txt'), made = () => createSuggestions(text, [], createLearner());
	let longest = 0, last = performance.now();
	const clock = setInterval(() => { const now = performance.now(); longest = Math.max(longest, now - last); last = now; }, 1);
	const one = made(), two = made();
	await Promise.all([one.ready, two.ready]);
	clearInterval(clock);
	assert.ok(longest < 60, `held up the page for ${longest} ms`);
	assert.equal(wordIndex(text), wordIndex(text));
	for (const it of [one, two]) it.layout(centres);
	for (let i = 0; i < 2; i++) one.note({ word: 'Chainmap', words: [], outcome: 'typed' });
	const path = [...'chainmap'].map(letter => centres[letter]);
	assert.equal(one.typed('chainma')[0], 'Chainmap'); assert.equal(one.swipe(path)[0], 'Chainmap');
	assert.ok(!two.typed('chainma').includes('Chainmap')); assert.ok(!two.swipe(path).includes('Chainmap'));
});

test('a word spelled out after a swipe is taken back can be swiped next time', async () => {
	const suggest = createSuggestions('the 200\nlocalist 45\n', [], createLearner());
	await suggest.ready;
	suggest.layout(centres);
	const path = [...'localhost'].map(letter => centres[letter]);
	assert.equal(suggest.swipe(path)[0], 'localist');
	suggest.note({ word: 'localist', words: ['localist'], outcome: 'removed' });
	suggest.note({ word: 'localhost', words: [], outcome: 'typed' });
	assert.equal(suggest.swipe(path)[0], 'localhost');
});

const { keyboards } = JSON.parse(await read("layouts.json"));
const files = keyboards.flatMap(({ id, pages = [], added = [] }) => [{ id, name: id, page: "letters" }, ...[...pages, ...added].map(({ page, rows }) => ({ id, name: `${id}-${page}`, page, rows }))]);
const entities = { '&amp;': '&', '&lt;': '<', '&gt;': '>' };

test('every keyboard has symbol and emoji pages, or says which are missing', () => {
	for (const { id, pages = [], missing } of keyboards) {
		const names = pages.map(({ page }) => page);
		if (!missing) assert.deepEqual(names, ['symbols', 'symbols-2', 'emoji'], id);
	}
});

for (const { name, page, rows } of files) {
	test(`${name}: expected keys, unique ids, and keys inside the board without overlap`, async () => {
		const svg = await read(`boards/${name}.svg`);
		const height = Number(svg.match(/viewBox="0 0 400 ([\d.]+)"/)[1]);
		const keys = [...svg.matchAll(/data-key="(\w+)"[^>]*>\s*<rect class="key-outline" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)]
			.map(([, key, ...box]) => [key, ...box.map(Number)]);
		const names = keys.map(([key]) => key);
		assert.equal(names.length, svg.match(/data-key=/g).length);
		assert.equal(new Set(names).size, names.length);
		if (page === 'letters') {
			assert.equal(names.filter(key => /^Key[A-Z]$/.test(key)).join(''),
				Array.from('QWERTYUIOPASDFGHJKLZXCVBNM', letter => 'Key' + letter).join(''));
		} else {
			// Every page leads back to the letters, and draws each symbol or emoji in the data, in order.
			assert.ok(names.includes('Letters'));
			// Symbols is the key that opens the symbol page, so an emoji category cannot share its name.
			if (page === 'emoji') assert.ok(!names.includes('Symbols'));
			const items = rows.flatMap(row => row.keys);
			const emoji = items.flatMap(item => item.emoji?.split(' ') ?? []);
			const marks = items.flatMap(item => Array.from(item.marks ?? item.digits ?? ''));
			// The keys under the emoji panel are all controls.
			assert.equal(Boolean(emoji.length || marks.length), page !== 'emoji-keys');
			assert.deepEqual([...svg.matchAll(/class="emoji flat">\s*<rect[^>]*>\s*<text[^>]*>([^<]+)</g)].map(match => match[1]), emoji);
			assert.deepEqual([...svg.matchAll(/<g data-key="\w+">\s*<rect[^>]*>\s*<text[^>]*>([^<]+)</g)]
				.map(match => entities[match[1]] ?? match[1]), marks);
		}
		const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(match => match[1]);
		assert.equal(new Set(ids).size, ids.length);
		for (const id of ids) assert.ok(id.startsWith(`${name}-`), id);
		for (const [, target] of svg.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(target), target);
		keys.forEach(([key, x, y, w, h], index) => {
			assert.ok(x >= 1 && y >= 1 && x + w <= 399 && y + h <= height - 1, `${key} leaves the board`);
			for (const [other, ox, oy, ow, oh] of keys.slice(index + 1)) {
				assert.ok(x + w <= ox || ox + ow <= x || y + h <= oy || oy + oh <= y, `${key} overlaps ${other}`);
			}
		});
	});
}
