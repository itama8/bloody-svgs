# bloody-svgs

A UI library drawn in ink and filled with liquid. The ink is SVG. The liquid is a crowd of dots, each keeping its own place
in the whole, so it pours and churns and still ends exactly where it should.

It has controls to use as they are, drawings, icons, objects to handle, and the parts and rules to make more. It is meant to
be picked up by a person or by an agent: agents start at [AGENTS.md](AGENTS.md).

```sh
npm install && npm run gallery    # then open http://127.0.0.1:8470/gallery/
```

## In an app

It is not on npm. Install it from GitHub, or from a folder beside your app while you work on both:

```sh
npm install github:itama8/bloody-svgs
npm install ../bloody-svgs
```

```js
import { mountVessel } from "bloody-svgs";

mountVessel(element, { label: "Travel", value: 14, max: 20, words: (v) => `₹${v}k of ₹20k`, shape: "jar" });
```

An app gets only the controls it imports. `bloody-svgs/react` has an adapter for React.

## Read more

- [The language](docs/language.md): what ink, liquid and each colour mean
- [Composing](docs/composing.md): making a new control from the parts
- [Drawing](docs/drawing.md): making a new drawing or icon
- [The keyboard](docs/keyboard.md): typing on an iPhone, Gboard, Samsung, SwiftKey or Sogou board, or ours
- [The stage](blood/README.md): objects and fluids, simulated in Blood

MIT. [NOTICE.md](NOTICE.md) credits the work of others in it.
