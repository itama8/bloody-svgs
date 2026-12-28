# Making a new drawing

A drawing is one idea with one small story, readable at 54 pixels. The 13 in `src/drawings/art.js` are the reference. Start
from the nearest one, and put yours beside them in the gallery, at `/gallery/?all`: it should look like the same hand drew it.

```js
receipt: {
	shows: "A receipt with its total",
	use: "Spending, records.",
	plays: "the total is written again",
	art: `
	<path class="ink pen" d="M 12 4 H 36 V 44 l -4 -3 l -4 3 l -4 -3 l -4 3 l -4 -3 l -4 3 Z" />
	<path class="ink pen faint" d="M 17 14 H 31 M 17 20 H 27" />
	<path class="yours pen m-rewrite" d="M 17 30 c 2 -2 3 2 6 0 s 5 -2 8 0" />`,
}
```

## The field

48 by 48, with 7 clear all round. Keep to 0 to 48. Lines are 1.6 wide with round ends, and the class sets that. Corners are 1 to 2 on
paper and boxes, 5 to 6 on friendly things. At most 26 shapes, and fewer is better.

## Two inks

Say what a shape is, never what colour it is.

- `ink`: the app, the machine, the box, the paper.
- `yours`: the person's part. Something they wrote is a short wavy line, never real letters.
- `ink-fill`, `yours-fill`, `yours-tint`: small solid pieces. `solid` is paper, to hide what is behind.
- `faint`: ink that steps back.

Every drawing has both inks. The person's part is what the eye should land on, so keep it small.

## The pen and the story

- `pen`: the line is written in when first seen. Draw it in the order a hand would.
- `pop`: it fades in. For fills, and for groups that move.
- `later`: it isn't there until the drawing plays. Use it for the end of the story, such as a tick.
- `m-…`: what it does when it plays. `moves` in `catalogue.json` lists them. `style="--ad:1s"` is when it starts.

Tell one thing: it is scanned, it is paid out, it is unpacked. It takes two seconds and ends where it began. If no move fits, add
one to `src/drawings/motion.js` that others can use, not one for a single drawing.

An element that both moves and is placed needs two groups, `transform` on the outer and `m-…` on the inner.

## Icons

An icon is four shapes at most, on a 24 field inside a margin of about 3. It has no classes: it takes the colour of the words
beside it. Add it to `src/icons.js`. Under 54 pixels use an icon, and above it a drawing.

## Then

`npm run build && npm run check`, and look at it in the gallery at rest, playing, in light and in dark. In an app you can keep a
drawing of your own with `addDrawings({ receipt })` and `addIcons`.

## If a model makes the first sketch

Give it this page and two or three drawings from `art.js`. Ask for paths, not a traced picture. What usually goes wrong: too
much detail, lines of different widths, real lettering, and no person in it.
