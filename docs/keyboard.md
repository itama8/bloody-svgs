# The keyboard

A phone's keyboard, drawn and working. Use it where the phone's own can't come up, or to see how something types on a
particular phone. For an ordinary form, leave the person their own.

```js
import { mountKeyboard } from "bloody-svgs/keyboard";

const keys = await mountKeyboard(host, { layout: "gboard", suggest: true, onSend: post });
keys.open();
```

To have it there the moment somebody asks, call `loadKeyboard` early with the same options. The host needs a height. The keyboard sits at its foot. With `input` it types into a field of yours and sends that field
`input` events. `catalogue.json` has every option. To write to an assistant with it, use `mountPrompt`, which makes room for the keys.

## The boards

| `layout` | Pages |
| --- | --- |
| none: Bloody, our own | Letters, numbers, engineering symbols, more symbols, and every emoji with search |
| `ios`, `gboard`, `swiftkey` | Letters, both symbol pages, and one screen of emoji |
| `samsung` | Letters, the first symbol page, and one screen of emoji |
| `sogou` | Letters |

`added: true` brings pages of ours that a phone does not have, in its own shape. Only Gboard has them: engineering symbols, on the
key that would open the number pad, and every emoji with search in place of the one drawn screen. Holding a symbol then types a
related one, so every symbol on our own board can be typed there too. Without `added`, a board is as the phone has it.

A page is missing where we found no real picture of it to draw from. The key that leads there is faded and does nothing.
The same goes for search, GIF, dictation and the rest of a phone's toolbar, which are drawn but not made.

## What it does

- Letters come out in the order they were pressed, however thumbs overlap. A tap between keys goes to the nearest one.
- A quick slip keeps the key. A slow slide picks another.
- Sliding along Space moves the caret. Holding Backspace takes whole words. Right after a swipe, one tap takes the swiped word and leaves the space before it.
- Holding a key types the mark in its corner, on the boards that have one.
- With `suggest`, a swipe types a word, and the row above offers three. It learns from what is kept. All of it is in English,
  and all of it stays on the device.

## Changing a board

`src/keyboard/layouts.json` holds every phone's board as data, in the units it was measured in, with where that came from and
what we are unsure of. `added` in it holds the pages of ours. Change it there and run `npm run build`. `plain.svg` is ours, kept by hand, and gives the others their
line and shared icons. Draw from an official page or a real screenshot, never from memory, and copy no logo, icon or font.

`emoji.txt` is made by `scripts/emoji-list.py`, which says what it needs.

## Swipes

The weights in `src/keyboard/swipe.js` were chosen on the first 24 MB of `dev.jsonl` in the FUTO swipe dataset, and checked on
the first 24 MB of `test.jsonl`, which other people swiped. On the 4,548 checked swipes of words we have, the first guess was
right 88.9% of the time, and the word was in the first three 96.1%. Don't tune on the checked set.

## Still to do

It came here from another project and does not speak [the language](language.md) yet. Its colours are the tokens, but its
movement is its own: `setFeel` does not reach it, and it has no liquid. It has not been tried on a real phone.
