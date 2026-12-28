# Making a new control

First look in `catalogue.json` for one that fits. If one nearly fits, an option on it is better than a second control.

Then answer these in a sentence each. They become its `about`.

1. What is the ink? What is this thing when nothing is happening?
2. What does the liquid say? If you can't answer, it needs none.
3. When should somebody use something else?

## The smallest one

A bar that fills. Everything a control needs is here.

```js
import { clamp, Dots, scope, Spring, Volume } from "bloody-svgs/parts";

const css = `.bs-bar{position:relative;height:28px;border-radius:14px;overflow:clip;background:var(--bs-well)}`;

export function mountBar(host, { label, value = 0 }) {
	// The scope owns the element, its CSS, and everything that has to stop when it goes.
	const s = scope(host, "bar", css), { el } = s;
	for (const [name, text] of Object.entries({ role: "meter", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 1 })) el.setAttribute(name, text);

	const level = new Spring(0, 0.45, 0.4), dots = new Dots(s, el);
	// Where a place in the liquid is on the page: `along` it, and `up` from its floor.
	const volume = new Volume((along, up) => [along, el.clientHeight - up]);

	// Runs only while it answers true, so a bar at rest costs nothing.
	const wake = s.clock((dt) => {
		const moving = level.step(dt);
		dots.stir(Math.min(0.7, Math.abs(level.v) * 0.4));
		volume.set(clamp(level.x, 0, 1) * el.clientWidth, 2, () => el.clientHeight);
		return dots.step(dt, volume) || moving;
	});
	const set = (next) => {
		level.to = clamp(next, 0, 1);
		el.setAttribute("aria-valuenow", level.to);
		wake();
	};
	s.resize(el, wake);
	set(value);
	return { set, destroy: s.end };
}
```

In this repo it goes in `src/components/`, imports from `../parts/`, and exports its `about`. In an app it can live in the
app until a second app wants it. [vessel.js](../src/components/vessel.js) is the next one to read: drawn ink, liquid that
pours, and a state that needs you.

## Which part for what

| You need | Take | See it in |
| --- | --- | --- |
| A value that moves, and can be caught halfway | `Spring` | everywhere |
| Liquid in a shape you can give as a row of heights | `Volume` and `Dots` | slider |
| Liquid that fills from a point and drains away | `Tank` | work-button, vessel, switch |
| Liquid lying under the chosen one, that runs to the next | `Swell` | nav, menu |
| A bead that says what is happening somewhere: working, ask, stopped | `Bead` | tasks, talk |
| A bead that marks a place, whose front runs ahead | `Drop` | steps, spot-menu |
| A liquid edge that leans and rings as it stops | `front` | slider |
| Words on top of liquid | `twice`, `part`, `wordsIn` | nav |
| Press, drag and flick | `hand` | slider |
| Keys and a screen reader for a value | `dial` | knob, slider |
| Something to drag along any line | `follow` | path |

## Promises every control keeps

- `mount(host, options)` answers with `set`, if there is something to set, and `destroy`. `set` never calls `onChange`.
- It works by touch, by mouse and by keys, and a screen reader hears what the liquid shows.
- Everything it starts goes through `scope`: `s.on`, `s.resize`, `s.after`, `s.clock`. Then `destroy` can't miss anything.
- Text goes in through `esc()` or `textContent`.
- It rests when nothing is happening, and holds still for a person who asked for less movement. The parts do this for you.
- What never rests, such as something working, uses `s.seen` so it stops off screen. See mark.js.
- It works on a page as strict as Pi Roam's: no `<style>`, no `style="…"` in markup, no `import()`. Write `data-css` and call `dress`.
- No colours, no easing and no timers of its own.

## Traps

- A `Volume` is measured from its floor. If the liquid is upside down, turn it round in the function you give it.
- Give `Dots` a box with `position: relative` and a size. The dots are drawn on a canvas that fills it.
- Read positions in the box's own pixels. `getBoundingClientRect` lies while a spring is scaling the control.
- `Dots` puts its canvas first in the box, so `firstElementChild` is the canvas from then on.
- Set `dots.words` again when the words or the size change, or the dots gather in the wrong place.
