import { dress, sheet } from '../parts/host.js';
import { createPhoneKeyboardTyping, pageKeys } from './typing.js';
import { stepCaret, revealCaret } from './caret.js';
import { createEmojiPanel, emojiStyles } from './emoji.js';

/*!
 * Send artwork from Omakase v2's invocation-send (Heroicons 2.2.0 paper-airplane).
 * MIT License. Copyright (c) Tailwind Labs, Inc.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
const sendArtwork = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"
	fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
	<path d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5"/>
</svg>`;
const svgNamespace = 'http://www.w3.org/2000/svg';
const cropTop = 44;
const boardHeight = 238;
const duration = 220;
const easing = 'cubic-bezier(.2,.7,.2,1)';
const pressDuration = 55;
const releaseDuration = 240;
const pressTravel = 2;
const touchSlop = 8;
// Before this, a finger leaving its key is taken for a sloppy tap and the first key stands.
// After it, the finger is choosing, so the key follows it.
const settleDelay = 160;
const escapeDistance = 24;
// Sliding along Space moves the caret. A quick tap may smear further than a settled finger.
// A touch that gets this many key widths from where it began is a swipe. Of real swipes over
// two neighbouring keys, 95% go further.
const swipeStart = .9;
const trailLife = 380;
const caretStart = 10;
const caretStartQuick = 26;
const caretStep = 9;
const letterKey = id => /^Key[A-Z]$/.test(id);
const layerKeys = new Set(['Shift', 'Symbols', 'MoreSymbols', 'Engineering', 'Letters', 'Emoji']);
// Keys a phone layout can have that act without typing a mark of their own.
const actionKeys = new Set(['Shift', 'Backspace', 'Enter', 'Space', 'Tab']);
// `emoji-keys` is the row of keys under the emoji panel. A layout with one uses the panel, not its drawn emoji.
const pageModes = { letters: 'letters', symbols: 'symbols', 'symbols-2': 'moreSymbols', engineering: 'engineering', emoji: 'emoji', 'emoji-keys': 'emoji' };
// Keys for number pages no layout has drawn yet.
const undrawnPages = new Set(['Numbers', 'NumberPad']);
// In a phone layout, blank space this far from every key belongs to none of them.
const layoutReach = 30;
const holdDelay = 450;
// Held Backspace deletes a word at a time: slow enough at first to stop on the right one.
const wordInterval = held => Math.max(130, 260 - held * 30);
const releaseDisplacements = Array.from({ length: 17 }, (_, index) => {
	if (index === 16) return 0;
	const t = releaseDuration / 1000 * index / 16;
	// Displacement of an underdamped spring released from rest.
	return Math.exp(-17 * t) * (Math.cos(30 * t) + 17 / 30 * Math.sin(30 * t));
});
const capFrame = displacement => ({
	transform: `translateY(${pressTravel * displacement}px) scale(${1 - .12 * displacement})`,
});

/** Height of the suggestion row, for hosts that reserve space for the keyboard. */
export const suggestionHeight = 42;

const styles = `
	:host { --keyboard-ink: var(--bs-ink); display: block; container-type: size; pointer-events: none;
		color: var(--bs-ink); font-family: var(--bs-font); }
	button, textarea { font: inherit; color: inherit; box-sizing: border-box; }
	button { -webkit-tap-highlight-color: transparent; }
	.launcher { position: absolute; inset-block-start: 0; inset-inline-end: 0; pointer-events: auto;
		display: grid; place-items: center; width: 44px; height: 44px; padding: 6px;
		border: 0; border-radius: 8px; background: transparent; cursor: pointer; }
	.launcher svg { display: block; width: 100%; }
	.launcher:hover, .launcher[aria-expanded="true"] { background: color-mix(in srgb, currentColor 7%, transparent); }
	.launcher:focus-visible, .composer button:focus-visible, .hit:focus-visible {
		outline: 1px dashed currentColor; outline-offset: 1px;
	}
	.panel { position: absolute; inset-block-end: 0; inset-inline: 0; margin-inline: auto;
		width: min(100%, 29rem, max(9rem, calc((100cqh - 86px) * var(--board-fit, 1.12)))); }
	.surface { opacity: 0; visibility: hidden; transform: translateY(8px);
		transition: opacity ${duration}ms ${easing}, transform ${duration}ms ${easing}, visibility 0ms ${duration}ms;
		background: var(--bs-paper); border-radius: 12px 12px 0 0; }
	.panel[data-open] .surface { opacity: 1; visibility: visible; transform: none; pointer-events: auto;
		transition: opacity ${duration}ms ${easing}, transform ${duration}ms ${easing}; }
	.composer { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: start;
		gap: 4px; padding-inline: 4px; }
	textarea { width: 100%; min-width: 0; display: block; padding: 8px 12px; height: clamp(44px, 11cqh, 96px);
		background: transparent; border: 0; resize: none; outline: none; font-size: 16px;
		line-height: 1.4; touch-action: pan-y; user-select: text; }
	.composer button { min-width: 44px; min-height: 44px; padding: 0 8px; border: 0;
		border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; touch-action: manipulation; }
	.composer .send { display: grid; place-items: center;
		color: var(--bs-paper); background: var(--bs-yours); }
	.composer .send svg { color: inherit; display: block; width: 20px; height: 20px; }
	.composer .close { background: transparent; font-size: 24px; font-weight: 400; line-height: 1; }
	.panel[data-external] { width: min(100%, 29rem); }
	.panel[data-external] .composer { display: none; }
	.words { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); height: ${suggestionHeight}px; padding-inline: 4px; }
	.words button { border: 0; background: none; padding: 0 6px; font-size: 16px; cursor: pointer; border-radius: 10px;
		white-space: nowrap; overflow: hidden; text-overflow: ellipsis; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
	.words button:active { background: color-mix(in srgb, currentColor 10%, transparent); }
	.words button[data-chosen] { font-weight: 650; color: var(--bs-yours); }
	.words button[data-taken] { font-weight: 650; background: color-mix(in srgb, var(--bs-yours) 18%, transparent); }
	.words button:focus-visible { outline: 1px dashed currentColor; outline-offset: -2px; }
	.trail { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; transition: opacity 160ms; }
	.trail polyline { fill: none; stroke: var(--bs-yours); stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; opacity: .75; }
	.board, .page { position: relative; }
	/* A phone layout keeps its own strip above the keys, and suggestions take its place. The key bubble comes later, so it stays on top. */
	.deck[data-layout] .words { position: absolute; z-index: 1; inset-block-start: 0; inset-inline: 0; }
	.deck[data-layout] :is(.words, .find) { height: min(${suggestionHeight}px, var(--strip, 100%)); }
	/* Inside the board's outline, which here runs round the strip too. */
	.deck[data-layout] .find { inset: 2px 3px auto; margin-top: -1px; border-radius: 10px 10px 0 0; }
	.deck[data-layout]:not([data-words]) .words { display: none; }
	.deck[data-words] .page :is(.suggestions, [data-strip]) { visibility: hidden; }
	.deck[data-words] .hit[data-strip] { visibility: hidden; }
	.board svg [data-missing] { opacity: .35; }
	.hit[aria-disabled="true"] { cursor: default; }
	.board svg { display: block; width: 100%; height: auto; pointer-events: none; }
	.hit { position: absolute; background: transparent; color: inherit; border: 0; padding: 0;
		border-radius: 5px; cursor: pointer; touch-action: none; }
	.hit[aria-pressed="true"] { background: color-mix(in srgb, currentColor 7%, transparent); }
	@media (hover: hover) and (pointer: fine) {
		.hit:hover { background: color-mix(in srgb, currentColor 5%, transparent); }
	}
	.board svg [data-key] { transform-box: fill-box; transform-origin: center; }
	.board svg [data-key][data-down] .key-outline {
		fill: var(--bs-yours); fill-opacity: .23;
		stroke: var(--bs-yours); stroke-opacity: .9;
	}
	.board svg [data-shift="once"] .key-outline,
	.board svg [data-shift="locked"] .key-outline {
		fill: var(--bs-yours); fill-opacity: .16;
		stroke: var(--bs-yours); stroke-opacity: .9;
	}
	.board[data-symbols] svg :is([data-key="Comma"], [data-key="Period"]) .key-legend { font-size: 21px; }
	.board svg .key-legend, .board svg .alternate, .board svg .icon { transition: opacity 120ms; }
	.board[data-caret] svg [data-key]:not([data-key="Space"]) :is(.key-legend, .alternate, .icon, use) { opacity: .2; }
	.key-preview {
		position: absolute; z-index: 1; transform: translate(-50%, calc(-100% - 5px));
		display: grid; place-items: center; min-width: 36px; height: 36px; padding: 0 6px;
		box-sizing: border-box; pointer-events: none; border-radius: 9px;
		color: var(--bs-paper); background: var(--bs-yours);
		font-size: 24px; line-height: 1; box-shadow: 0 3px 9px #0003;
	}
	.key-preview::after {
		content: ''; position: absolute; inset-block-end: -4px; width: 9px; height: 9px;
		border-radius: 1px; background: inherit; transform: rotate(45deg);
	}
	.board[data-symbols] svg .alternate { font-size: 10.5px; }
	.board[data-symbols] svg [data-key="Shift"] .key-legend { font-size: 15px; }
	${emojiStyles}
	.error { margin: 0; padding: 3px 12px; font-size: 12px; }
	[hidden] { display: none; }
	@media (prefers-reduced-motion: reduce) {
		.surface, .panel[data-open] .surface { transition: none; }
	}
`;


function makeLauncher(artwork, top = cropTop, tall = boardHeight) {
	const svg = artwork.cloneNode(false);
	svg.removeAttribute('role');
	svg.removeAttribute('aria-labelledby');
	svg.setAttribute('aria-hidden', 'true');
	svg.setAttribute('viewBox', `0 ${top} 400 ${tall}`);
	const outline = artwork.querySelector('.board-outline').cloneNode();
	outline.setAttribute('y', top + 2);
	outline.setAttribute('height', tall - 4);
	outline.setAttribute('rx', '28');
	outline.setAttribute('fill', 'none');
	outline.setAttribute('stroke', 'currentColor');
	outline.setAttribute('stroke-width', '1.15');
	outline.setAttribute('vector-effect', 'non-scaling-stroke');
	svg.append(outline);
	for (const cap of artwork.querySelectorAll('.key-outline')) {
		if (cap.closest('[data-symbol-only], [data-emoji-only]')) continue;
		const mark = document.createElementNS(svgNamespace, 'rect');
		const [x, y, width, height] = ['x', 'y', 'width', 'height'].map(name => Number(cap.getAttribute(name)));
		mark.setAttribute('x', x + 3);
		mark.setAttribute('y', y + 9);
		mark.setAttribute('width', width - 6);
		mark.setAttribute('height', height - 18);
		mark.setAttribute('rx', '7');
		mark.setAttribute('fill', 'currentColor');
		mark.setAttribute('opacity', cap.closest('.return') ? '1' : '.58');
		svg.append(mark);
	}
	svg.classList.add('keyboard-launcher-art');
	return svg;
}

/** The keys, the row above them and the field, in a shadow root on `host`. `mountKeyboard` in index.js is the way in.
 * `artwork` is the built-in board's SVG, `layout` a phone's own, and `loadEmoji` answers with emoji.txt.
 * @param {HTMLElement} host
 * @param {any} options */
export function mountBoard(host, {
	artwork: source,
	loadEmoji,
	copyText = text => navigator.clipboard.writeText(text),
	unsent = 'Couldn’t copy. Try again.',
	onReserve = () => {},
	launcher: externalLauncher,
	// A host with its own text field passes it here. The keyboard then types into
	// that field, hides its composer, and leaves sending to the host.
	input: externalInput,
	// Milliseconds of vibration per key press, or 0 for none. Change it later with setHaptic.
	haptic = 0,
	// From suggest.js. Turns on swipe typing and the row of suggestions.
	suggest,
	// { load, save } for the emoji used last and the skin tone. Without it they last until the page closes.
	emojiMemory,
	// A phone's own keyboard: { id, pages: { letters, symbols, 'symbols-2', emoji } }, each an SVG as text. With pages of ours,
	// `engineering` takes over the number pad key, and `emoji-keys` puts the emoji panel in place of the drawn emoji.
	layout,
	restoreFocus,
} = {}) {
	const emojiPanel = !layout || Boolean(layout.pages['emoji-keys']);
	// A destroyed keyboard leaves its emptied root behind, and an element can only be given one.
	const root = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
	root.adoptedStyleSheets = [];
	const given = new Set(), wear = css => { if (!given.has(css)) { given.add(css); sheet(root, css); } };
	wear(styles);
	/** An SVG's own CSS goes in with ours, since a page may refuse a `<style>`. */
	const parse = text => {
		const svg = document.importNode(new DOMParser().parseFromString(text.replaceAll(' style="', ' data-css="').replace(/<style>([\s\S]*?)<\/style>/g, (_, css) => { wear(css); return ''; }), 'image/svg+xml').documentElement, true);
		return dress(svg);
	};
	const artwork = parse(layout ? layout.pages.letters : source);
	root.innerHTML = `${externalLauncher ? '' : '<button class="launcher" type="button" aria-label="Open keyboard" aria-controls="panel"></button>'}
		<section class="panel" id="panel" aria-label="Keyboard" inert>
			<div class="surface">
				<div class="composer">
					<button class="close" type="button" aria-label="Close keyboard">×</button>
					<textarea aria-label="Text to copy" inputmode="none"></textarea>
					<button class="send" type="button" aria-label="Send" title="Send">${sendArtwork}</button>
				</div>
				<p class="error" role="status" hidden></p>
				<div class="deck"${suggest || layout ? '' : ' data-bare'}${layout ? ' data-layout' : ''}>
					${suggest ? '<div class="words" role="group" aria-label="Suggestions"><button type="button"></button><button type="button"></button><button type="button"></button></div>' : ''}
					<div class="board"><div class="key-preview" aria-hidden="true" hidden></div></div>
				</div>
			</div>
		</section>`;
	const launcher = externalLauncher ?? root.querySelector('.launcher');
	const panel = root.querySelector('.panel');
	const input = externalInput ?? root.querySelector('textarea');
	if (externalInput) panel.dataset.external = '';
	const send = root.querySelector('.send');
	const close = root.querySelector('.close');
	const error = root.querySelector('.error');
	const board = root.querySelector('.board');
	const deck = root.querySelector('.deck');
	const preview = root.querySelector('.key-preview');
	// Where the keys type: the host's field, or the emoji search while that is open.
	let field = input;
	const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

	// One view per page. The built-in artwork is a single page whose keys change what they say.
	const views = new Map();
	function addView(mode, art, top, tall, strip = 0) {
		const outline = art.querySelector('.board-outline');
		outline.setAttribute('y', top + 1);
		outline.setAttribute('height', tall - 2);
		art.setAttribute('viewBox', `0 ${top} 400 ${tall}`);
		art.setAttribute('aria-hidden', 'true');
		const page = document.createElement('div');
		page.className = 'page';
		page.append(art);
		board.append(page);
		const keys = new Map();
		for (const cap of art.querySelectorAll('[data-key]')) {
			const { key } = cap.dataset;
			const symbolOffset = Number(cap.closest('[data-symbol-offset]')?.dataset.symbolOffset ?? 0);
			const emojiDrop = Number(cap.closest('[data-emoji-drop]')?.dataset.emojiDrop ?? 0);
			const rect = cap.querySelector('rect');
			const [x, y, width, height] = ['x', 'y', 'width', 'height'].map(name => Number(rect.getAttribute(name)));
			const button = document.createElement('button');
			button.type = 'button';
			button.className = 'hit';
			button.dataset.key = key;
			button.toggleAttribute('data-strip', Boolean(cap.closest('[data-strip]')));
			Object.assign(button.style, {
				left: `${(x - 2) / 4}%`, width: `${(width + 4) / 4}%`,
				top: `${(y - top - 2) / tall * 100}%`,
				height: `${(height + 4) / tall * 100}%`,
			});
			const legend = cap.querySelector('.key-legend');
			const altLegend = cap.querySelector('.alternate');
			keys.set(key, { id: key, contacts: new Map(), button, cap, legend, altLegend, alt: altLegend?.textContent, x, y, width,
				symbolOffset, symbolOnly: cap.hasAttribute('data-symbol-only'), emojiDrop, emojiOnly: cap.hasAttribute('data-emoji-only'),
				previewY: `${(y - top) / tall * 100}%` });
			page.append(button);
		}
		views.set(mode, { page, keys, tall, strip: strip / tall });
	}
	/** Prepares one page of a phone layout, and returns what each of its keys types. */
	function addLayoutPage(mode, art) {
		const spare = layout.pages.engineering && art.querySelector('[data-key="NumberPad"]');
		if (spare) {
			// The number pad has no page to open, so its key leads to the engineering symbols.
			const [name, ...rest] = spare.querySelectorAll('text');
			spare.dataset.key = 'Engineering';
			name.textContent = '±≤²';
			name.setAttribute('class', 'key-legend');
			const rect = spare.querySelector('rect');
			name.setAttribute('y', Number(rect.getAttribute('y')) + Number(rect.getAttribute('height')) / 2 + 4.5);
			for (const line of rest) line.remove();
		}
		const caps = [...art.querySelectorAll('[data-key]')];
		const tall = Number(art.getAttribute('viewBox').split(' ')[3]);
		const drawnStrip = art.querySelector('.suggestions');
		// Word strips hold sample words. Real suggestions replace them, or the space goes.
		const tools = drawnStrip && !drawnStrip.querySelector('text');
		const first = Math.min(...caps.filter(cap => !cap.closest('[data-strip]')).map(cap => Number(cap.querySelector('rect').getAttribute('y'))));
		if (drawnStrip && !tools) drawnStrip.remove();
		const top = drawnStrip && !tools && !suggest ? first - 8 : 0;
		addView(mode, art, top, tall - top, drawnStrip && !top ? first - 4 : 0);
		const { keys } = views.get(mode), types = {};
		for (const key of keys.values()) {
			const { id, cap, legend } = key, text = cap.classList.contains('emoji') ? cap.textContent.trim() : legend?.textContent;
			if (id === 'Shift') {
				const mark = document.createElementNS(svgNamespace, 'path'), [x, y] = ['x', 'y'].map(name => Number(cap.querySelector('use').getAttribute(name)));
				mark.setAttribute('d', `M${x + 6} ${y + 23}h8`);
				mark.setAttribute('class', 'icon caps-mark');
				cap.append(mark);
			} else if (undrawnPages.has(id)) {
				key.inert = true;
				cap.toggleAttribute('data-missing', true);
			} else if (id in pageKeys) {
				const there = Object.entries(pageModes).some(([page, name]) => name === pageKeys[id] && layout.pages[page]);
				key.inert = !there;
				cap.toggleAttribute('data-missing', !there);
			} else if (!actionKeys.has(id) && !(id === 'Search' && emojiPanel)) {
				// Search, GIF, dictation and the like are drawn but have nothing behind them here.
				if (text && [...graphemes.segment(text)].length === 1) types[id] = text;
				else key.inert = true;
			}
			// A held key types one mark, so a hint such as ",!?" is only a picture.
			if (key.alt && [...graphemes.segment(key.alt)].length !== 1) key.alt = undefined;
			if (id === 'Space' && !legend) {
				key.legend = document.createElementNS(svgNamespace, 'text');
				key.legend.setAttribute('class', 'key-legend');
				const rect = cap.querySelector('rect');
				key.legend.setAttribute('x', key.x + key.width / 2);
				key.legend.setAttribute('y', Number(rect.getAttribute('y')) + Number(rect.getAttribute('height')) / 2 + 4.5);
				cap.append(key.legend);
			}
			const name = id.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
			key.name = types[id] ?? name[0].toUpperCase() + name.slice(1);
			key.button.setAttribute('aria-label', key.name);
			if (key.inert) key.button.setAttribute('aria-disabled', 'true');
		}
		return types;
	}
	const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
	let pages;
	if (layout) {
		pages = {};
		for (const [name, mode] of Object.entries(pageModes)) {
			if (!layout.pages[name] || (name === 'emoji' && emojiPanel)) continue;
			pages[mode] = addLayoutPage(mode, name === 'letters' ? artwork : parse(layout.pages[name]));
		}
		deck.style.setProperty('--strip', `${views.get('letters').strip * 100 || 100}%`);
		if (emojiPanel) {
			const { keys, tall } = views.get('emoji');
			// How much of the bottom the panel leaves to the keys, as a share of the width.
			deck.style.setProperty('--emoji-foot', `${(tall - Math.min(...[...keys.values()].map(key => key.y)) + 5) / 4}%`);
			const icons = document.createElementNS(svgNamespace, 'svg');
			for (const [name, value] of Object.entries({ width: 0, height: 0, 'aria-hidden': 'true'})) icons.setAttribute(name, value);
			icons.style.position = 'absolute';
			// The panel's category icons are in the built-in artwork, whichever keys are on show.
			icons.append(parse(source).querySelector('defs'));
			panel.append(icons);
		}
		const heights = [...views.values()].map(view => Number(view.page.querySelector('svg').getAttribute('viewBox').split(' ')[3]));
		panel.style.setProperty('--board-fit', .9 * 400 / Math.max(...heights));
	} else {
		artwork.querySelector('.suggestions').remove();
		addView('letters', artwork, cropTop, boardHeight);
	}
	const [, launcherTop, , launcherTall] = artwork.getAttribute('viewBox').split(' ').map(Number);
	const launcherArt = makeLauncher(artwork, launcherTop, launcherTall);
	launcher.append(launcherArt);
	launcher.setAttribute('aria-expanded', 'false');
	const symbolRows = artwork.querySelectorAll('[data-symbol-offset]'), emojiRows = artwork.querySelectorAll('[data-emoji-drop]');
	// The keys of the page on show.
	let { keys, strip } = views.get('letters');
	const everyKey = () => [...views.values()].flatMap(view => [...view.keys.values()]);

	// iOS has no vibration API, but Safari ticks when a switch control flips. That tick has one
	// fixed strength, and needs a finished touch, so it comes on release instead of on press.
	const canVibrate = 'vibrate' in navigator;
	const tick = !canVibrate && 'switch' in HTMLInputElement.prototype ? document.createElement('label') : null;
	if (tick) {
		tick.hidden = true;
		tick.innerHTML = '<input type="checkbox" switch tabindex="-1">';
		tick.setAttribute('aria-hidden', 'true');
		root.append(tick);
	}
	function buzz(released) {
		if (!haptic) return;
		if (tick) { if (released) tick.click(); }
		else if (!released && canVibrate) navigator.vibrate(haptic);
	}

	let open = false, saving = false;
	// A contact started on an old layer must never type the key now underneath it.
	let layerRevision = 0;
	let previewContact, previewTimer;
	const touches = new Map();
	const typing = createPhoneKeyboardTyping(pages);

	const emojiKeys = new Set(['Symbols', 'Search', 'Space', 'Period', 'Backspace']);
	const alternateOf = key => typing.alternateFor(key.id, key.alt);
	function cornerMark({ cap, x, y, width }, text) {
		const mark = document.createElementNS(svgNamespace, 'text');
		mark.setAttribute('class', 'alternate');
		mark.setAttribute('x', x + width - 4);
		mark.setAttribute('y', y + 11);
		mark.style.fontSize = '10.5px';
		mark.textContent = text;
		cap.append(mark);
		return mark;
	}
	function updateLayout() {
		const { mode, shift } = typing;
		({ keys, strip } = views.get(mode));
		for (const [name, view] of views) view.page.hidden = name !== mode;
		const shiftKey = keys.get('Shift');
		if (shiftKey) {
			shiftKey.cap.dataset.shift = shift;
			shiftKey.cap.querySelector('.caps-mark').style.display = shift === 'locked' ? '' : 'none';
			shiftKey.button.setAttribute('aria-pressed', String(shift !== 'off'));
			shiftKey.button.setAttribute('aria-label', shift === 'locked' ? 'Shift, Caps Lock on' : 'Shift');
		}
		for (const [id, key] of keys) {
			const label = { Backspace: 'Backspace, hold to delete words', Search: emojiPanel && 'Search emoji', Engineering: 'Engineering symbols' }[id];
			if (label) key.button.setAttribute('aria-label', label);
			const value = typing.keyValue(id);
			if (value === undefined) continue;
			// Boards without Shift, such as Sogou's, print capitals and type small letters.
			if (letterKey(id) && shiftKey) key.legend.textContent = value;
			const alternate = alternateOf(key);
			if (alternate && !key.altLegend) key.altLegend = cornerMark(key, alternate);
			key.button.setAttribute('aria-label', alternate ? `${value}, hold for ${alternate}` : value);
		}
	}
	function updateKeys() {
		if (layout) return updateLayout();
		const { mode, shift, isSymbols } = typing, isEmoji = mode === 'emoji';
		board.toggleAttribute('data-symbols', isSymbols);
		for (const row of symbolRows) {
			if (isSymbols) row.setAttribute('transform', `translate(${row.dataset.symbolOffset} 0)`);
			else row.removeAttribute('transform');
		}
		for (const row of emojiRows) {
			if (isEmoji) row.setAttribute('transform', `translate(0 ${row.dataset.emojiDrop})`);
			else row.removeAttribute('transform');
		}
		for (const [id, key] of keys) {
			const shown = isEmoji ? emojiKeys.has(id) : key.symbolOnly ? isSymbols : !key.emojiOnly;
			key.button.hidden = !shown;
			key.cap.style.display = shown ? '' : 'none';
			if (key.emojiDrop) key.button.style.top = `${(key.y + (isEmoji ? key.emojiDrop : 0) - cropTop - 2) / (282 - cropTop) * 100}%`;
			if (key.symbolOffset) {
				const offset = isSymbols ? key.symbolOffset : 0;
				key.button.style.left = `${(key.x + offset - 2) / 4}%`;
			}
			const value = typing.keyValue(id);
			if (value === undefined) continue;
			key.legend.textContent = value;
			const alternate = alternateOf(key);
			if (key.altLegend) key.altLegend.textContent = alternate ?? '';
			key.button.setAttribute('aria-label', alternate ? `${value}, hold for ${alternate}` : value);
		}
		const symbolsKey = keys.get('Symbols');
		symbolsKey.legend.textContent = isSymbols || isEmoji ? 'ABC' : '?123';
		symbolsKey.button.setAttribute('aria-label', isSymbols || isEmoji ? 'Letters' : 'Symbols');
		for (const [id, label] of Object.entries({
			Backspace: 'Backspace, hold to delete words', Emoji: 'Emoji', Space: 'Space', Enter: 'Enter, new line',
		})) keys.get(id).button.setAttribute('aria-label', label);
		keys.get('Comma').button.setAttribute('aria-label', mode === 'moreSymbols' ? 'Less than' : 'Comma');
		keys.get('Period').button.setAttribute('aria-label', mode === 'moreSymbols' ? 'Greater than' : 'Period');
		keys.get('Search')?.button.setAttribute('aria-label', 'Search emoji');
		if (mode !== 'engineering') keys.get('SymbolExtra')?.button.setAttribute('aria-label', mode === 'moreSymbols' ? 'Backslash' : 'Slash, hold for ÷');
		const shiftKey = keys.get('Shift');
		shiftKey.cap.dataset.shift = mode === 'letters' ? shift : 'off';
		shiftKey.legend.style.display = isSymbols ? '' : 'none';
		shiftKey.legend.textContent = { symbols: '±≤²', engineering: '~[<' }[mode] ?? '?123';
		shiftKey.cap.querySelector('use').style.display = isSymbols ? 'none' : '';
		shiftKey.cap.querySelector('.caps-mark').style.display = mode === 'letters' && shift === 'locked' ? '' : 'none';
		if (isSymbols) {
			shiftKey.button.removeAttribute('aria-pressed');
			shiftKey.button.setAttribute('aria-label', { symbols: 'Engineering symbols', engineering: 'More symbols' }[mode] ?? 'Numbers and symbols');
		} else {
			shiftKey.button.setAttribute('aria-pressed', String(mode === 'letters' && shift !== 'off'));
			shiftKey.button.setAttribute('aria-label', mode === 'letters' && shift === 'locked' ? 'Shift, Caps Lock on' : 'Shift');
		}
	}

	function setOpen(next, focus = true) {
		if (open === next || (saving && !next)) return;
		open = next;
		if (!open) {
			leaveSearch();
			if (typing.mode === 'emoji') showLayer(() => typing.showLetters());
			typing.resetShiftTap();
			for (const contact of touches.values()) clearTimeout(contact.timer);
			touches.clear();
			showCaretMode();
			for (const key of everyKey()) key.clearPress();
			hidePreview();
		}
		panel.toggleAttribute('data-open', open);
		if (open) refreshWords();
		panel.inert = !open;
		launcher.setAttribute('aria-expanded', String(open));
		onReserve(open ? panel.getBoundingClientRect() : null);
		if (open) { if (focus) input.focus({ preventScroll: true }); }
		else if (restoreFocus) restoreFocus();
		else launcher.focus({ preventScroll: true });
	}

	async function finish() {
		if (saving) return;
		if (!input.value) { setOpen(false); return; }
		saving = true;
		input.readOnly = true;
		try {
			await copyText(input.value);
		} catch {
			error.textContent = unsent;
			error.hidden = false;
			input.focus({ preventScroll: true });
			return;
		} finally {
			saving = false;
			input.readOnly = false;
		}
		input.value = '';
		error.hidden = true;
		setOpen(false);
	}

	/* Swiped words, and the row above the keys. `recent` is the last word put in by a swipe or a
		 suggestion, for as long as the caret still sits right behind it. */
	let recent = null;
	// Where the caret is after a swiped word was taken back and the space before it stayed.
	let spare = -1;
	const choices = suggest ? [...root.querySelectorAll('.words button')] : [];
	const wordAtCaret = () => {
		const { value, selectionStart: at, selectionEnd: end } = field;
		if (at !== end || /[A-Za-z']/.test(value[at] ?? '')) return null;
		const word = value.slice(0, at).match(/(?:^|[\s("[{*_])([A-Za-z][A-Za-z']*)$/)?.[1];
		return word ? { word, start: at - word.length, end: at } : null;
	};
	// The word before, when nothing but spaces comes between.
	const wordBefore = start => field.value.slice(0, start).match(/([A-Za-z][A-Za-z']*) +$/)?.[1].toLowerCase() ?? null;
	// Points are measured in key widths, so a recording only makes sense with the keys it was made on.
	const note = event => suggest.note({ ...event, layout: layout?.id ?? 'built-in' });
	/** The recent word is final: moved past, taken back, or sent. */
	function settle(outcome) {
		if (!recent || recent.settled) return;
		recent.settled = true;
		if (field !== input) return; // What someone looks up is not what they write.
		const { plain, words, word, points, previous, tapped } = recent, rank = words.indexOf(word);
		note({ word: plain[rank] ?? word, words: plain, previous, points, tapped,
			outcome: outcome ?? (tapped ? 'typed' : rank > 0 ? 'picked' : 'kept') });
	}
	function settleTyped() {
		const current = suggest?.usable && field === input && !isRecent() ? wordAtCaret() : null;
		if (!current || current.word.length < 2) return;
		const opening = /(?:^|[.!?]\s*|\n\s*)$/.test(field.value.slice(0, current.start));
		note({ word: opening ? current.word[0].toLowerCase() + current.word.slice(1) : current.word,
			words: [], previous: wordBefore(current.start), outcome: 'typed' });
	}
	const isRecent = () => recent !== null && field.selectionStart === recent.end && field.selectionEnd === recent.end
		&& field.value.slice(recent.start, recent.end) === recent.word;
	function replace(text, start, end) {
		field.setRangeText(text, start, end, 'end');
		if (externalInput || field !== input) field.dispatchEvent(new Event('input', { bubbles: true }));
		revealCaret(field);
	}
	// A tapped suggestion is settled, so it shows as pressed, fades and leaves the row empty.
	let taken = null;
	/** Shows the row over a phone layout's own strip. Pictures on the strip stay away until the text is
			empty, so they do not blink in after every word. Keys there, as on Samsung, come back at once. */
	function coverStrip(on) {
		if (!layout) return;
		const pictures = ![...keys.values()].some(key => key.button.hasAttribute('data-strip'));
		deck.toggleAttribute('data-words', strip > 0 && (on || (pictures && field.value !== '')));
	}
	function take(button) {
		offer([]);
		coverStrip(true);
		button.textContent = recent.word;
		button.toggleAttribute('data-taken', true);
		const fade = taken = button.animate([{ opacity: 1 }, { opacity: 1, offset: .35 }, { opacity: 0 }], { duration: 320, easing: 'ease-out' });
		fade.onfinish = () => { if (taken === fade) offer([]); };
	}
	function offer(words, chosen) {
		taken?.cancel();
		taken = null;
		coverStrip(words.length > 0);
		// The best guess sits in the middle, under neither thumb's corner.
		[1, 0, 2].forEach((slot, rank) => {
			const button = choices[slot], word = words[rank] ?? '';
			button.textContent = word;
			button.disabled = !word;
			button.removeAttribute('data-taken');
			button.toggleAttribute('data-chosen', Boolean(word) && word === chosen);
		});
	}
	function matchCase(word, like) {
		if (like.length > 1 && like === like.toUpperCase()) return word.toUpperCase();
		return /^[A-Z]/.test(like) ? word[0].toUpperCase() + word.slice(1) : word;
	}
	function refreshWords() {
		if (!suggest?.usable) return;
		if (isRecent()) {
			if (!recent.accepted) offer(recent.words, recent.word);
			else if (!taken) offer([]);
			return;
		}
		settle();
		recent = null;
		const current = field === input ? wordAtCaret() : null;
		if (!current) return offer([]);
		const guesses = suggest.typed(current.word, wordBefore(current.start)).map(word => matchCase(word, current.word));
		offer([...new Set([guesses[0] ?? current.word, current.word, ...guesses.slice(1)])], current.word);
	}
	function swipeWord(points) {
		tidySearch();
		const searching = field !== input;
		if (isRecent()) settle(); else { settle(); settleTyped(); }
		const previous = wordBefore(field.selectionStart) ?? (wordAtCaret()?.word.toLowerCase() ?? null);
		let words = suggest.swipe(points, previous, searching ? 10 : 6);
		if (searching) {
			// Of the words this swipe could be, take the likeliest that finds an emoji.
			const typed = field.value.slice(0, field.selectionStart);
			const found = words.find(word => emoji.finds(`${typed} ${word}`));
			words = found ? [found] : words.slice(0, 1);
		}
		if (!words.length) return false;
		spare = -1;
		const { value, selectionStart: start, selectionEnd: end } = field, before = value.slice(0, start);
		const { shift } = typing;
		const sentence = /(?:^|[.!?]\s*|\n\s*)$/.test(before);
		const dress = word => shift === 'locked' ? word.toUpperCase()
			: shift === 'once' || sentence ? word[0].toUpperCase() + word.slice(1) : word;
		if (!searching) words = words.filter((word, i) => words.findIndex(other => dress(other) === dress(word)) === i).slice(0, 3);
		const cased = searching ? words : words.map(dress);
		const lead = /[^\s("[{/@#*_-]$/.test(before) ? ' ' : '';
		replace(lead + cased[0] + (/^[A-Za-z0-9]/.test(value.slice(end)) ? ' ' : ''), start, end);
		const from = start + lead.length;
		recent = { start: from, end: from + cased[0].length, word: cased[0], words: cased, lead: lead.length,
			plain: words, points, previous };
		field.setSelectionRange(recent.end, recent.end);
		typing.endShift();
		updateKeys();
		refreshWords();
		keepFocus();
		return true;
	}
	choices.forEach(button => {
		button.addEventListener('pointerdown', event => event.preventDefault());
		button.addEventListener('click', () => {
			const word = button.textContent, swiped = isRecent(), target = swiped ? recent : wordAtCaret();
			if (!word || !target || saving) return;
			const { plain, points, previous, tapped } = swiped ? recent : { tapped: target.word, previous: wordBefore(target.start) };
			replace(word, target.start, target.end);
			recent = { plain, points, previous, tapped, start: target.start, end: target.start + word.length, word, accepted: true, lead: swiped ? recent.lead : 0,
				words: swiped ? recent.words : [...choices].map(choice => choice.textContent).filter(Boolean) };
			recent.plain ??= recent.words;
			buzz(false); buzz(true);
			take(button);
			keepFocus();
		});
	});
	function measureKeys() {
		if (!suggest || !keys.has('KeyQ')) return;
		const spot = id => {
			const r = keys.get(id).button.getBoundingClientRect();
			return [r.left + r.width / 2, r.top + r.height / 2];
		};
		const [q, w] = [spot('KeyQ'), spot('KeyW')], pitch = w[0] - q[0];
		if (pitch <= 0 || typing.isSymbols) return;
		const centres = {};
		for (let i = 0; i < 26; i++) {
			const name = String.fromCharCode(97 + i), [x, y] = spot(`Key${name.toUpperCase()}`);
			centres[name] = [(x - q[0]) / pitch, (y - q[1]) / pitch];
		}
		suggest.layout(centres);
	}
	/** Where the letters are. A swipe keeps this from its start, since the page can change under it. */
	function letterGrid() {
		const q = keys.get('KeyQ').button.getBoundingClientRect();
		return { q, pitch: keys.get('KeyW').button.getBoundingClientRect().left - q.left };
	}
	/** Client positions to key widths. */
	function toKeys(points, { q, pitch }) {
		return points.map(({ x, y, at }) => [(x - q.left - q.width / 2) / pitch, (y - q.top - q.height / 2) / pitch, at - points[0].at]);
	}

	function keepFocus() {
		if (field.getRootNode().activeElement !== field) field.focus({ preventScroll: true });
	}

	/* Emoji. The grid types straight into the draft. Search has a field of its own, and while it is
		 open every key, swipe and slide goes there. `draftWord` holds the draft's last swiped word meanwhile. */
	let draftWord = null, focusing = false;
	const emoji = createEmojiPanel(deck, { load: loadEmoji, memory: emojiMemory, onPick: placeEmoji, onClose: () => { leaveSearch(); keepFocus(); } });
	function showGrid(on) {
		if (on) emoji.showGrid(); else emoji.hide();
		if (!on && typing.mode === 'letters') lettersBack();
	}
	/** Letters hidden behind another page had no size to measure. */
	function lettersBack() {
		measureKeys();
		if (suggest) placeEarly();
	}
	/** Change layer from outside the keys, so a finger already down cannot type what is now under it. */
	function showLayer(change) {
		const was = typing.mode;
		change();
		if (was === typing.mode) return;
		layerRevision++;
		updateKeys();
		if (was === 'emoji' && emojiPanel) showGrid(false);
	}
	function aimAt(next) {
		if (field === next) return;
		const other = recent;
		field = next;
		recent = next === input ? draftWord : null;
		draftWord = next === input ? null : other;
		focusing = true;
		keepFocus();
		focusing = false;
		refreshWords();
	}
	function openSearch() {
		showLayer(() => typing.showLetters());
		emoji.showSearch();
		aimAt(emoji.field);
	}
	function leaveSearch() {
		if (!emoji.searching) return;
		aimAt(input);
		emoji.hide();
	}
	/** After a pick the results stay up for more, until the draft is typed in again. */
	function tidySearch() { if (emoji.searching && field === input) leaveSearch(); }
	function placeEmoji(char) {
		if (saving) return;
		aimAt(input);
		if (emoji.searching) emoji.rest();
		// A swipe leaves no space after its word, so an emoji after a word brings one.
		const lead = /[\p{L}\p{N}.,!?)]$/u.test(input.value.slice(0, input.selectionStart)) ? ' ' : '';
		if (isRecent()) settle(); else settleTyped();
		recent = null;
		replace(lead + char, input.selectionStart, input.selectionEnd);
		buzz(false); buzz(true);
		refreshWords();
	}
	emoji.field.addEventListener('focus', () => {
		if (focusing || field !== input || !emoji.searching) return;
		emoji.resume(); // Tapped again after a pick.
		aimAt(emoji.field);
	});
	// Keys from a real keyboard stay in the search, whatever the page does with stray ones.
	emoji.field.addEventListener('keydown', event => {
		if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
		if (event.key === 'Escape') { event.preventDefault(); leaveSearch(); }
		else if (event.key === 'Enter') { event.preventDefault(); emoji.pickFirst(); }
		event.stopPropagation();
	});

	function activate(id, held = false, glyph) {
		if (saving) return;
		if (id !== 'Backspace') tidySearch();
		if (id === 'Search') { openSearch(); return true; }
		if (field !== input && id === 'Enter') return emoji.pickFirst();
		if (field !== input && id === 'Emoji') leaveSearch();
		if (isRecent()) {
			// Backspace takes back a swiped word whole. A letter after one starts the next word.
			settle(id === 'Backspace' ? 'removed' : undefined);
			if (id === 'Backspace' && !held) {
				// The space stays, so the next word doesn't run into the one before.
				replace('', recent.start, recent.end);
				spare = recent.lead ? recent.start : -1;
				recent = null;
				refreshWords();
				return true;
			}
			if (letterKey(id) && !typing.isSymbols && typing.mode === 'letters' && !held) replace(' ', recent.end, recent.end);
		} else if (['Space', 'Enter', 'Comma', 'Period'].includes(id)) settleTyped();
		const before = field.value.length;
		const { mode, shift } = typing;
		const wasEmoji = mode === 'emoji';
		const action = typing.activate(id, {
			value: field.value, start: field.selectionStart, end: field.selectionEnd,
		}, { held, alternate: keys.get(id)?.alt, glyph });
		if (action?.type === 'replace') {
			// Nobody typed that space, so a mark or another space takes its place.
			if (action.start === spare && action.end === spare && field === input && /^[\s.,!?;:)\]}%]/.test(action.text)) action.start--;
			spare = -1;
			field.setRangeText(action.text, action.start, action.end, 'end');
			// Scripted edits fire no input event, and a host needs one to follow its own field.
			if (externalInput || field !== input) field.dispatchEvent(new Event('input', { bubbles: true }));
			revealCaret(field);
		}
		if (mode !== typing.mode) layerRevision++;
		if (mode !== typing.mode || shift !== typing.shift) updateKeys();
		if (emojiPanel && wasEmoji !== (typing.mode === 'emoji')) showGrid(!wasEmoji);
		else if (mode !== typing.mode && typing.mode === 'letters') lettersBack();
		keepFocus();
		refreshWords();
		return field.value.length !== before;
	}

	function hidePreview() {
		clearTimeout(previewTimer);
		previewContact = null;
		preview.hidden = true;
	}

	function showPreview(key, glyph, contact) {
		hidePreview();
		if (!glyph) return;
		previewContact = contact;
		preview.textContent = glyph;
		const offset = typing.isSymbols ? key.symbolOffset : 0;
		preview.style.left = `${(key.x + offset + key.width / 2) / 4}%`;
		preview.style.top = key.previewY;
		preview.hidden = false;
	}

	function releasePreview(contact, cancelled = false) {
		if (previewContact !== contact) return;
		if (cancelled) hidePreview();
		else previewTimer = setTimeout(hidePreview, 135);
	}

	for (const key of everyKey()) {
		const { id, button, cap } = key;
		const { contacts } = key;
		let motion, pointerClick;
		const glyph = () => typing.keyValue(id);

		function currentDisplacement() {
			if (!motion) return 0;
			const transform = getComputedStyle(cap).transform;
			// Translation and scale follow the same displacement, including spring overshoot.
			return transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).f / pressTravel;
		}
		key.stopMotion = () => {
			motion?.cancel();
			motion = null;
		};
		function reboundKey() {
			const displacement = currentDisplacement();
			key.stopMotion();
			if (reducedMotion.matches || !displacement) return;
			const frames = releaseDisplacements.map(value => capFrame(value * displacement));
			const rebound = cap.animate(frames, { duration: releaseDuration });
			motion = rebound;
			rebound.onfinish = () => { if (motion === rebound) motion = null; };
		}
		function pressKey() {
			const displacement = currentDisplacement();
			key.stopMotion();
			cap.setAttribute('data-down', '');
			if (!reducedMotion.matches) {
				motion = cap.animate([capFrame(displacement), capFrame(1)], {
					duration: pressDuration, easing: 'ease-out', fill: 'forwards',
				});
			}
		}
		function releaseKey({ cancelled = false, finishPress = false } = {}) {
			cap.removeAttribute('data-down');
			if (cancelled) key.stopMotion();
			else if (finishPress && motion) {
				const press = motion;
				press.onfinish = () => { if (motion === press) reboundKey(); };
			} else reboundKey();
		}
		key.press = pressKey;
		key.release = releaseKey;
		key.clearPress = () => {
			for (const contact of contacts.values()) clearTimeout(contact.timer);
			contacts.clear();
			pointerClick = undefined;
			key.stopMotion();
			cap.removeAttribute('data-down');
		};

		function endContact(event, cancelled) {
			const contact = contacts.get(event.pointerId);
			if (!contact) return;
			contacts.delete(event.pointerId);
			clearTimeout(contact.timer);
			if (!contacts.size) releaseKey({ cancelled });
			const stale = contact.layer !== layerRevision;
			releasePreview(contact, cancelled || stale);
			if (cancelled || contact.held || stale) return;
			pointerClick = contact.layer;
		}

		// Mouse and pen. Touch is handled once for the whole board, below.
		button.addEventListener('pointerdown', event => {
			if (event.pointerType === 'touch' || event.button !== 0 || !open || saving || key.inert || contacts.has(event.pointerId)) return;
			event.preventDefault(); // Keep the text selection while using a drawn key.
			pointerClick = undefined;
			const contact = { layer: layerRevision, held: false, timer: undefined };
			if (!contacts.size) pressKey();
			contacts.set(event.pointerId, contact);
			showPreview(key, glyph(), contact);
			if (typing.supportsHold(id, key.alt)) {
				const alt = alternateOf(key);
				function hold() {
					if (saving || contact.layer !== layerRevision) return;
					contact.held = true;
					if (alt && previewContact === contact) showPreview(key, alt, contact);
					activate(id, true);
					if (id === 'Backspace') contact.timer = setTimeout(hold, wordInterval(contact.words = (contact.words ?? 0) + 1));
				}
				contact.timer = setTimeout(hold, holdDelay);
			}
		});
		const isTouch = event => event.pointerType === 'touch';
		button.addEventListener('pointerup', event => { if (!isTouch(event)) endContact(event, false); });
		for (const name of ['pointerleave', 'pointercancel', 'lostpointercapture']) {
			button.addEventListener(name, event => { if (!isTouch(event)) endContact(event, true); });
		}
		button.addEventListener('click', event => {
			if (!open || saving || key.inert || event.pointerType === 'touch' || event.sourceCapabilities?.firesTouchEvents) return;
			if (event.detail === 0) {
				// Keyboard and assistive clicks have no pointerdown to start the press.
				if (!contacts.size) {
					const contact = {};
					pressKey();
					showPreview(key, glyph(), contact);
					releaseKey({ finishPress: true });
					releasePreview(contact);
				}
			} else {
				// A pointer click needs a completed mouse or pen press on this key.
				if (pointerClick !== layerRevision) return;
				pointerClick = undefined;
			}
			activate(id);
		});
	}

	/* Touch. Letters come out in the order they were pressed, and a tap is never dropped for
		 landing between keys or drifting off one. Capture sends a finger's later events to the
		 element it started on, and all of them bubble to the board. */
	const distanceTo = (rect, x, y) => Math.hypot(
		Math.max(rect.left - x, 0, x - rect.right), Math.max(rect.top - y, 0, y - rect.bottom));
	function nearestKey(x, y, accepts = () => true) {
		let best, least = Infinity;
		for (const key of keys.values()) {
			if (key.button.hidden || (key.button.hasAttribute('data-strip') && deck.hasAttribute('data-words')) || !accepts(key)) continue;
			const distance = distanceTo(key.button.getBoundingClientRect(), x, y);
			if (distance < least) { best = key; least = distance; }
		}
		return best;
	}
	/** In a phone layout, whether a touch is on a toolbar picture or blank space instead of a key. */
	function missesKeys(key, x, y) {
		if (!layout) return false;
		const { top, height } = board.getBoundingClientRect(), distance = distanceTo(key.button.getBoundingClientRect(), x, y);
		return key.inert || distance > (y < top + height * strip - 4 ? 8 : layoutReach);
	}
	const typesGlyph = key => typing.keyValue(key.id) !== undefined;
	function landOn(key, contact) {
		contact.key = key;
		if (!key.contacts.size) key.press();
		key.contacts.set(contact.pointer, contact);
		showPreview(key, contact.glyph ?? typing.keyValue(key.id), contact);
	}
	function leave(contact, cancelled) {
		clearTimeout(contact.timer);
		contact.key.contacts.delete(contact.pointer);
		if (!contact.key.contacts.size) contact.key.release({ cancelled });
	}
	function commit(contact) {
		if (contact.done) return;
		contact.done = true;
		clearTimeout(contact.timer);
		if (contact.layer !== layerRevision) return;
		buzz(true);
		activate(contact.key.id, false, contact.glyph);
	}
	const spaces = [...views.values()].flatMap(view => view.keys.get('Space') ?? []).map(({ legend }) => [legend, legend.textContent]);
	function showCaretMode() {
		const on = [...touches.values()].some(contact => contact.caret);
		board.toggleAttribute('data-caret', on);
		for (const [legend, name] of spaces) legend.textContent = on ? '‹   ›' : name;
	}
	function slideCaret(contact, x, now) {
		if (!contact.caret) {
			const travel = Math.abs(x - contact.x);
			if (contact.done || travel < (now - contact.at < settleDelay ? caretStartQuick : caretStart)) return;
			contact.done = true; // No space is typed once the slide begins.
			contact.caret = { x, now, carry: 0 };
			showCaretMode();
			return;
		}
		const { caret } = contact, moved = x - caret.x;
		// Slow is one character a step. A fast swipe covers up to three times the ground.
		const speed = Math.abs(moved) / Math.max(1, now - caret.now);
		caret.carry += moved / caretStep * (1 + 2 * Math.min(1, Math.max(0, speed - .4)));
		caret.x = x;
		caret.now = now;
		const steps = Math.trunc(caret.carry);
		if (!steps) return;
		caret.carry -= steps;
		const { selectionStart: start, selectionEnd: end, value } = field;
		// Moving off a selection first goes to the end it is heading for, as arrow keys do.
		const next = start === end ? stepCaret(value, start, steps) : steps < 0 ? start : end;
		if (start === end && next === start) return;
		field.setSelectionRange(next, next);
		revealCaret(field);
		refreshWords();
		if (haptic && canVibrate) navigator.vibrate(Math.ceil(haptic / 2));
	}
	const trail = document.createElementNS(svgNamespace, 'svg'), trailLine = document.createElementNS(svgNamespace, 'polyline');
	trail.classList.add('trail');
	trail.setAttribute('aria-hidden', 'true');
	trail.append(trailLine);
	if (suggest) board.append(trail);
	function drawTrail(points) {
		const { left, top } = board.getBoundingClientRect(), since = points.at(-1).at - trailLife;
		trailLine.setAttribute('points', points.filter(point => point.at >= since).map(({ x, y }) => `${(x - left).toFixed(1)},${(y - top).toFixed(1)}`).join(' '));
	}
	function followSwipe(contact, event) {
		if (!contact.points || contact.held) return false;
		for (const { clientX: x, clientY: y, timeStamp: at } of event.getCoalescedEvents?.().length ? event.getCoalescedEvents() : [event])
			contact.points.push({ x, y, at });
		if (!contact.swiping) {
			if (contact.done || touches.size > 1) return false;
			const [from] = contact.points;
			if (Math.hypot(event.clientX - from.x, event.clientY - from.y) < swipeStart * contact.grid.pitch) return true;
			contact.swiping = contact.done = true;
			clearTimeout(contact.timer);
			hidePreview();
			trail.style.transition = 'none';
			trail.style.opacity = '1';
		}
		drawTrail(contact.points);
		return true;
	}
	// Swipes made before the word list has arrived wait for it, in order.
	let early = [];
	function placeEarly() {
		if (!suggest.usable) return;
		const waiting = early;
		early = [];
		waiting.forEach(swipeWord);
	}
	function endSwipe(contact, cancelled) {
		trail.style.transition = '';
		trail.style.opacity = '0';
		if (cancelled) return;
		const points = toKeys(contact.points, contact.grid);
		if (!suggest.usable) early.push(points);
		else if (swipeWord(points)) { buzz(false); buzz(true); }
	}
	function endTouch(contact, cancelled) {
		touches.delete(contact.pointer);
		if (contact.swiping) endSwipe(contact, cancelled);
		if (contact.caret) showCaretMode();
		leave(contact, cancelled);
		releasePreview(contact, cancelled);
		if (!cancelled) commit(contact);
	}
	function waitForHold(contact) {
		const { id } = contact.key, alt = alternateOf(contact.key);
		if (contact.glyph !== undefined || !typing.supportsHold(id, contact.key.alt)) return;
		contact.timer = setTimeout(function hold() {
			if (saving || contact.layer !== layerRevision) return;
			if (alt && previewContact === contact) showPreview(contact.key, alt, contact);
			contact.held = contact.done = true;
			const changed = activate(id, true);
			// Backspace buzzes for each word, and stops once there is nothing left to delete.
			if (id !== 'Backspace' || changed) buzz(false);
			if (id === 'Backspace') contact.timer = setTimeout(hold, wordInterval(contact.words = (contact.words ?? 0) + 1));
		}, holdDelay);
	}
	// Suppress legacy touch-generated mouse events, including clicks without touch metadata.
	board.addEventListener('touchstart', event => event.preventDefault(), { passive: false });
	board.addEventListener('pointerdown', event => {
		if (event.pointerType !== 'touch' || !open || saving || touches.has(event.pointerId)) return;
		event.preventDefault();
		const waiting = [...touches.values()].filter(contact => !contact.done);
		// Shift or ?123 still held down applies to this key. Any other key types first, and this
		// one keeps the glyph it showed, even if typing the first one closes the symbol page.
		const chord = waiting.some(contact => layerKeys.has(contact.key.id));
		if (chord) waiting.forEach(commit);
		// The keys this finger was heading for are now under the emoji.
		if (chord && emojiPanel && typing.mode === 'emoji') return;
		const key = nearestKey(event.clientX, event.clientY);
		if (missesKeys(key, event.clientX, event.clientY)) return;
		const { mode } = typing, shown = typing.keyValue(key.id);
		if (!chord) waiting.forEach(commit);
		const contact = {
			pointer: event.pointerId, x: event.clientX, at: event.timeStamp, layer: layerRevision, held: false, done: false,
			glyph: mode === typing.mode ? undefined : shown,
		};
		if (suggest && letterKey(key.id) && typing.mode === 'letters' && contact.glyph === undefined) {
			contact.points = [{ x: event.clientX, y: event.clientY, at: event.timeStamp }];
			contact.grid = letterGrid();
		}
		touches.set(contact.pointer, contact);
		buzz(false);
		landOn(key, contact);
		waitForHold(contact);
	});
	board.addEventListener('pointermove', event => {
		const contact = touches.get(event.pointerId);
		if (!contact) return;
		const { clientX: x, clientY: y } = event, { key } = contact;
		if (key.id === 'Space') slideCaret(contact, x, event.timeStamp);
		if (contact.caret || followSwipe(contact, event)) return;
		if (keys.get(key.id) !== key) return; // Its page has closed, so there is nothing to slide to.
		if (distanceTo(key.button.getBoundingClientRect(), x, y) <= touchSlop) return;
		if (contact.held) return endTouch(contact, true);
		if (contact.done || event.timeStamp - contact.at < settleDelay) return;
		if (distanceTo(board.getBoundingClientRect(), x, y) > escapeDistance) return endTouch(contact, true);
		if (key.id === 'Space') return;
		if (!typesGlyph(key)) return endTouch(contact, true);
		const next = nearestKey(x, y, typesGlyph);
		if (next === key) return;
		leave(contact, true);
		contact.glyph = undefined;
		landOn(next, contact);
	});
	board.addEventListener('pointerup', event => {
		const contact = touches.get(event.pointerId);
		if (contact) endTouch(contact, false);
	});
	for (const name of ['pointercancel', 'lostpointercapture']) {
		board.addEventListener(name, event => {
			const contact = touches.get(event.pointerId);
			if (contact) endTouch(contact, true);
		});
	}

	const listeners = new AbortController();
	reducedMotion.addEventListener('change', event => {
		if (event.matches) for (const key of everyKey()) key.stopMotion();
	}, { signal: listeners.signal });
	launcher.addEventListener('click', () => setOpen(!open), { signal: listeners.signal });
	close.addEventListener('click', () => setOpen(false), { signal: listeners.signal });
	send.addEventListener('click', () => void finish(), { signal: listeners.signal });
	launcher.addEventListener('keydown', event => {
		if (event.key === 'Escape' && open) setOpen(false);
	}, { signal: listeners.signal });
	panel.addEventListener('keydown', event => {
		if (event.isComposing) return;
		if (event.key === 'Escape') {
			event.preventDefault();
			event.stopPropagation();
			setOpen(false);
		}
	});
	updateKeys();
	// Back in the draft by touch: the search is over.
	input.addEventListener('focus', () => { if (!focusing) leaveSearch(); }, { signal: listeners.signal });
	if (suggest) {
		offer([]);
		// Off the first frames: building the index takes a moment on a phone.
		suggest.ready.then(() => setTimeout(() => { if (listeners.signal.aborted) return; measureKeys(); refreshWords(); placeEarly(); }, 60), () => { early = []; });
		// The host can move the caret or clear the field without a key being pressed.
		input.addEventListener('input', event => { if (event.isTrusted) refreshWords(); }, { signal: listeners.signal });
		input.addEventListener('pointerup', () => setTimeout(refreshWords), { signal: listeners.signal });
	}
	const observer = new ResizeObserver(() => {
		measureKeys();
		if (suggest) placeEarly();
		if (open) onReserve(panel.getBoundingClientRect());
	});
	observer.observe(host);
	observer.observe(panel);
	return {
		open: (focus = true) => setOpen(true, focus),
		close: () => setOpen(false),
		/** 'timed' takes a length, 'fixed' is on or off, 'none' has no haptics. */
		haptics: canVibrate ? 'timed' : tick ? 'fixed' : 'none',
		setHaptic(ms) { haptic = ms; },
		/** Call before clearing the field, so the last word counts. */
		finishWord() { leaveSearch(); if (!suggest) return; if (recent) settle(); else settleTyped(); recent = null; },
		refreshWords,
		/** How tall the page on show is in a host this wide, for hosts that make room before it gets there. */
		heightFor(width) {
			const across = Math.min(width, 29 * parseFloat(getComputedStyle(document.documentElement).fontSize));
			return across * views.get(typing.mode).tall / 400 + (suggest && !layout ? suggestionHeight : 0);
		},
		launcherRect: () => launcher.getBoundingClientRect(),
		destroy() {
			listeners.abort();
			suggest?.destroy?.();
			observer.disconnect();
			for (const contact of touches.values()) clearTimeout(contact.timer);
			touches.clear();
			for (const key of everyKey()) key.clearPress();
			hidePreview();
			if (open) onReserve(null);
			launcherArt.remove();
			launcher.removeAttribute('aria-expanded');
			root.replaceChildren();
		},
	};
}
