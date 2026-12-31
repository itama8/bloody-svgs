# Work by others

bloody-svgs is MIT, see [LICENSE](LICENSE).

## Fingerprint artwork

In `src/drawings/touchprint.js` and `svg/pictures/touchprint.svg`, from [andrsrxn/icons](https://github.com/andrsrxn/icons).

```
MIT License

Copyright (c) 2026 Andrés Raxón (andrsrxn)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Blood

`src/stage/feel.wasm` is built from the source in `blood/` with [Blood](https://blood-lang.org). The fluid's forces, the splash and
the hold follow the simulation on blood-lang.org (`site/app/ex_finale_ink.blood`, MIT).

## The keyboard

- `src/keyboard/english.txt` is selected from `en_US_wordlist.combined` in LatinIME. Copyright The Android Open Source Project,
  [Apache License 2.0](src/keyboard/LICENSE-APACHE-2.0.txt). Its first lines say what was changed.
- `src/keyboard/emoji.txt` is made from Unicode's `emoji-test.txt` and CLDR's English annotations, under the Unicode License v3,
  which is at the top of the file.
- The Send icon in `src/keyboard/board.js` is paper-airplane from [Heroicons](https://heroicons.com) 2.2.0. MIT License,
  Copyright (c) Tailwind Labs, Inc. The terms are beside it.
- The weights for reading swipes were tuned on the MIT-licensed [FUTO swipe dataset](https://huggingface.co/datasets/futo-org/swipe.futo.org).
  None of it is here.
- The phone boards are drawn by us, in our own line and with our own icons, from the layouts of the keyboards they are named after.
  Their names belong to their owners, who have no part in this. `src/keyboard/layouts.json` lists where each layout was read.

## The gallery

The GitHub mark in `gallery/index.html` is from [Octicons](https://github.com/primer/octicons), MIT, Copyright (c) GitHub Inc.
The mark itself is GitHub's trademark, and is there only to link to this repository.
