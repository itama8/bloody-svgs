# bloody-svgs

**[Play with the gallery →](https://itama8.github.io/bloody-svgs/)**

A UI library drawn in ink and filled with liquid. Plain ES modules and SVG, no framework required, nothing to install at run time.

**Ink says what a thing is. Liquid says what is happening to it.**

A jar is ink; how full it is, is liquid. A button is paper and words; that it is working is liquid. The liquid is not a CSS fill or a shader—it is a crowd of SVG dots, each owning a share of the volume, so it pours, sloshes, churns, freezes in place, and still lands on the exact pixel you sent it to.

<p align="center">
  <img src="assets/pool.gif" alt="Liquid dots pouring from one icon shape into another" width="640">
</p>

It ships with 20+ controls, animated ink drawings, icons, on-screen SVG keyboards (with swipe and suggestions), interactive 3D-ish objects with a real fluid simulation compiled from [Blood](https://blood-lang.org), and the parts and rules to build more.

---

## Some of the interactions

### Controls (`Nav`, `Switch`, `Knob`, `Slider`, `Vessel`)

Liquid lies where you are, pours into vessels, and turns gold when something hits a limit and needs you.

<p align="center">
  <img src="assets/controls.gif" alt="Nav, Switch, Knob, Slider, and Vessel controls reacting with liquid dots" width="680">
</p>

### Press anywhere (`SpotMenu`)

Press anywhere on a surface, push toward a choice, and let go in one move. A drop of liquid appears where your finger lands and reaches out like a tongue toward whichever choice you lean toward.

<p align="center">
  <img src="assets/spot-menu.gif" alt="SpotMenu radial liquid menu on a dotted canvas" width="520">
</p>

### Work that shows its state (`WorkButton`, `Steps`, `Mark`)

Liquid has a small, strict vocabulary:
- **Churning** means working.
- **Frozen grey** means stopped—it keeps its shape so you can see how far it got.
- **Gold** means it needs you (the one thing on a screen allowed to stand out).
- **Calm** means done, or nothing to say. When nothing is happening, the page draws nothing.

<p align="center">
  <img src="assets/work-states.gif" alt="WorkButton, Steps, and Mark moving through working, stopped, needs you, and done states" width="680">
</p>

### Objects & real fluid (`Stage`)

Things you can pick up, turn, dunk, or toss—simulated in [Blood](https://blood-lang.org) and compiled to WebAssembly (`feel.wasm`). Tap the water to splash, grab a buoy and drag it under; objects float, hang, or sink by weight. Scenes are plain JSON data.

<p align="center">
  <img src="assets/stage-pool.gif" alt="Interactive fluid simulation with floating buoys and a heavy hex nut in a tank" width="680">
</p>

### Putting controls together (`Canvas`)

`Tools`, `Area`, `Cursors`, `Question`, `Prompt`, `Talk`, and `Tasks` working together on a shared canvas—built for apps where people and assistants work side by side.

<p align="center">
  <img src="assets/canvas.png" alt="Shared canvas demo combining Tools, Area, Cursors, Question, and Prompt" width="760">
</p>

### Light & dark out of the box

Dark and light follow the page's `color-scheme` automatically (with Clay and Notepad themes included). Everything also respects `prefers-reduced-motion` and is keyboard- and screen-reader-accessible.

<p align="center">
  <img src="assets/light-dark.png" alt="Controls shown side by side in light and dark mode" width="760">
</p>

### Ink drawings, icons & keyboards

Animated ink drawings (`Tile`) for features, templates, and empty states—drawn in ink alone because nothing is happening to them yet. The library also includes an SVG keyboard (`mountKeyboard`) with iPhone, Gboard, Samsung, SwiftKey, Sogou, and custom layouts, complete with swipe typing and local English word suggestions.

<p align="center">
  <img src="assets/drawings.png" alt="Grid of ink drawing tiles including Helper, Payday, Inventory, Route, Spending, Savings, Network, and Fridge" width="720">
</p>

---

## Try the gallery

Every control, drawing, keyboard layout, and Blood fluid scene is live in the local gallery:

**[Play with it](https://itama8.github.io/bloody-svgs/)**

```sh
npm install && npm run gallery
# open http://127.0.0.1:8470/gallery/
```

---

## Use it in an app

This package is not published to npm. Install it straight from GitHub, or from a sibling folder while developing:

```sh
npm install github:itama8/bloody-svgs
npm install ../bloody-svgs
```

Every control is `mount…(element, options)` and brings its own CSS. An app only gets what it imports.

```js
import { mountSwitch, mountVessel, setFeel } from "bloody-svgs";

const snap = mountSwitch(el, {
  label: "Snap things into line",
  value: true,
  onChange: save,
});
snap.set(false);   // moves it without calling onChange
snap.destroy();    // removes it and cleans up everything it started

mountVessel(jarEl, {
  label: "Travel",
  value: 14,
  max: 20,
  words: (v) => `₹${v}k of ₹20k`,
  shape: "jar",
});

// Tune motion for the whole page (no control has a feel of its own)
setFeel({ pace: 60, chaos: 55, give: 1 });
```

### With React

```jsx
import { mountSwitch } from "bloody-svgs";
import { Bloody } from "bloody-svgs/react";

<Bloody mount={mountSwitch} label="Snap" value={on} onChange={setOn} />
```

---

## What's in the box

| Entrypoint | What it gives you |
| --- | --- |
| `bloody-svgs` | All controls (`Nav`, `Menu`, `SpotMenu`, `Slider`, `Knob`, `Switch`, `Vessel`, `WorkButton`, `Steps`, `Mark`, `Path`, `Timeline`, `Prompt`, `Talk`, `Tasks`, `Question`, `Area`, `Tools`, `Cursors`, `Tile`, `Touchprints`), drawings, icons, `setFeel`, `repaint` |
| `bloody-svgs/react` | `<Bloody />` adapter for React 18+ |
| `bloody-svgs/stage` | `mountStage` — interactive objects and real fluids simulated in Blood (WASM) |
| `bloody-svgs/keyboard` | `mountKeyboard` — on-screen SVG keyboards with swipe and local suggestions |
| `bloody-svgs/parts` | Primitives (`Dots`, `Volume`, `Spring`, `Swell`, `Tank`, `Bead`, `Drop`, …) to compose new controls |
| `bloody-svgs/tokens` | Design tokens (`--bs-*`) and what each colour means |

It is meant to be picked up by both people and coding agents: agents start at [AGENTS.md](AGENTS.md) and [catalogue.json](catalogue.json) (generated from the source).

---

## Read more

- [The language](docs/language.md) — what ink, liquid, and each colour mean
- [Composing](docs/composing.md) — making a new control from the parts
- [Drawing](docs/drawing.md) — making a new drawing or icon
- [The keyboard](docs/keyboard.md) — typing on iPhone, Gboard, Samsung, SwiftKey, Sogou, or our own board
- [The stage](blood/README.md) — objects and fluids simulated in Blood

MIT. [NOTICE.md](NOTICE.md) credits the work of others in this repo.
