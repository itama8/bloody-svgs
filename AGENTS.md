# bloody-svgs

UI drawn in ink and filled with liquid, for our apps. Plain ES modules and SVG, no framework, nothing to install at run time.

**Ink says what a thing is. Liquid says what is happening to it.** Every rule here follows from that.
[docs/language.md](docs/language.md) is the whole language. Read it before you make anything new.

## Find your way

`catalogue.json` lists everything there is, with when to use it and when not to. It is made from the code, so trust it.

| You want to | Do this |
| --- | --- |
| Use a control | Look under `controls`. Copy its `example`. |
| Show a feature, a template or an empty state | Look under `drawings`. Use `mountTile`, or `drawing(name)` for a still one. |
| Make a control that isn't there | [docs/composing.md](docs/composing.md). Start from the `parts`. |
| Type without the phone's own keyboard | [docs/keyboard.md](docs/keyboard.md). `mountKeyboard`, from `bloody-svgs/keyboard`. |
| Draw something that isn't there | [docs/drawing.md](docs/drawing.md). Start from the nearest drawing. |
| Make an object to handle | [blood/README.md](blood/README.md). It is data, not code. |
| Change a colour, or how everything moves | The tokens in CSS, or `setFeel`. Never inside one control. |

Look for something that fits first, then compose from parts, and only then add a part.

## Using it

```js
import { mountSwitch } from "bloody-svgs";

const snap = mountSwitch(element, { label: "Snap things into line", value: true, onChange: save });
snap.set(false);   // moves it, and does not call onChange
snap.destroy();    // takes it away, with everything it started
```

- Every control is `mount…(element, options)`. It brings its own CSS. `mountStage` and `mountKeyboard` are the ones that you have to await.
- In React: `<Bloody mount={mountSwitch} label="Snap" value={on} onChange={setOn} />`, from `bloody-svgs/react`.
- In a Pi Roam plugin, take the keyboard and the stage from `bloody-svgs/keyboard/whole` and `bloody-svgs/stage/whole`. [docs/sushi.md](docs/sushi.md) has the rest.
- Dark and light follow the page's `color-scheme`. If your app switches by hand, call `repaint()` after.
- Labels may be anything a person typed. `rider`, `under` and added artwork are markup, so give them only what you trust.

## Changing it

| Folder | What it holds |
| --- | --- |
| `src/tokens.js` | Every colour, and what it means |
| `src/parts/` | What controls are made of |
| `src/components/` | One control in each file, with `about`: its page in the catalogue |
| `src/drawings/` | The drawings, and the moves they may use |
| `src/stage/`, `blood/` | Objects to handle, and the simulation behind them |
| `src/keyboard/` | The keyboard, its word lists, and `layouts.json`: every phone's board as data |
| `svg/pictures/` | Finished artwork, kept by hand |
| `gallery/stands.json`, `src/keyboard/boards/` but `plain.svg`, `src/keyboard/boards.json`, `src/stage/feel.json`, `svg/drawings/`, `svg/icons/`, `types/`, `catalogue.json` | Made by `npm run build`. Don't edit them, and do commit them. |

A new control is one file in `src/components/`, one line in `src/index.js` and one test. The gallery finds it by itself and runs its
`example`. For something better to play with, add a stand: `gallery/stands/<the same file name>.js`. Few words there: things to press.

Every push to `main` puts the gallery on https://itama8.github.io/bloody-svgs/, newest first. New objects, drawings and icons show up too.
`gallery/arrange.js` gives things their place on the wall, or leaves them out.

```sh
npm install
npm run gallery     # then open http://127.0.0.1:8470/gallery/, or /gallery/?all for what is left out too
npm run build       # after changing anything in src/
npm run check       # the design rules a machine can check
npm test            # needs Chromium, or another one named by CHROMIUM
```

Look at what you made in the gallery, in light and dark and at 390 pixels, before you call it done. The checks can't see
that something is ugly.
