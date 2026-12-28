# The stage

Objects and fluids you can handle, drawn as SVG, written in [Blood](https://blood-lang.org). `mountStage` plays them. An
object is data that an agent can write. How it responds is fixed here, so a new object feels as good as the last one.

It is an experiment, since Blood is pre-alpha. Nothing else in the library needs it. The built file is
`src/stage/feel.wasm`, so you need Blood only to change what is in this folder.

Two things differ from the controls: it keeps its own feel, which `setFeel` does not reach, and an object has its own
colours, on a dark ground.

| You | A thing to turn | A thing to carry | A fluid |
| --- | --- | --- | --- |
| Tap | Chooses it. The rest step back | Chooses it | Splashes at once |
| Tap a spot | Chooses the spot, which turns to face you | The same | |
| Drag | Its surface follows the finger | It follows the finger, and pushes any fluid aside | Pulls, after 0.2 s |
| Let go moving | It spins on and slows | It glides, or falls back into its pool | It gathers itself |
| Pause, then let go | It stays | It stays | |
| Tab, arrows, Space, Escape | Choose, turn, press, let go | Choose, carry, press, let go | Choose, splash |

## What an agent writes

Put it in `src/stage/objects/`, and look at it in the gallery.

```json
{ "things": [{ "id": "nut", "label": "M36 nut", "x": 600, "y": 330, "size": 120, "grip": "turn", "weight": "heavy",
  "parts": [{ "shape": "can", "sides": 6, "tall": 0.4 }],
  "spots": [{ "id": "face", "label": "Bearing face", "around": 30, "along": 0.5 }] }] }
```

- Shapes are `ball`, `can`, `ring` and `lathe`, a profile turned about an axis. `sides` makes any but a ring angular.
- On the stage `y` runs down. Inside a thing `x` is to the right, `y` is up and `z` comes toward you. It is first seen
  from a little above, turned slightly.
- `ball` has radius 1. `can` has radius 1 and runs from -1 to 1 along its upright axis. `ring` lies flat, with radius 1
  to the middle of its tube, and `thick` is the tube's own radius. `wide`, `tall` and `deep` multiply these.
- A lathe's profile is `[radius, height]` pairs. To make it hollow, go up the outside, down the bore and back to the first
  pair. `smooth` rounds its corners.
- Each part is scaled, then pitched (its top comes toward you), then rolled (its top goes left), then moved.
- A spot's `around` starts at the right (`x`) and 90 faces you, before the part is tilted. `along` runs the length of the
  profile, so on a hollow lathe the first half is about the outside.
- The parts are centred and scaled together until a ball of radius `size` just holds them.
- `weight` is the one word about motion. In a pool, `light` floats, `medium` hangs just under the surface and `heavy` lies
  on the floor.
- An unknown field, or a number out of range, is refused with a reason. `spec.blood` has every field and limit.

## What the tests promise

Any object the schema allows, under any hand: nothing breaks, leaves the stage or keeps moving. A press never makes a
thing jump, the same flick ends in the same place at 30, 60 and 120 frames a second, a chosen spot on a ball always ends
up facing you, and keys reach everything. A spot inside a hollow part can still be hidden.

## Files

| File | What it owns |
| --- | --- |
| `feel.blood` | Every number that decides a response |
| `spec.blood` | What data may say |
| `stage.blood` | What a press, drag, hold and key do |
| `solid.blood`, `water.blood` | Shapes and fluids |
| `view.blood`, `web.blood`, `../src/stage/index.js` | SVG, the browser's way in, and pointer events |

Needs Blood 0.0.25, Clang 16 or newer, `wasm-ld` and Node.

```sh
blood check && blood test --engine native && blood lint
node build.mjs      # writes ../src/stage/feel.wasm
```

## Traps

- Run the tests with `--engine native`. Blood's interpreter is too slow for the fluids.
- Enum variants need a capital. After a line break Blood reads `.ring` as a field.
- A stage has a fixed budget of lines, shared by its parts. More parts are coarser, not slower.
- The fluid's forces, the splash and the 0.2 s hold follow the simulation on blood-lang.org (MIT, `site/app/ex_finale_ink.blood`).
