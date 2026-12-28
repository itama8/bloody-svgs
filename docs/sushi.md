# In Sushi, and other Pi Roam plugins

Every control here has been run in a plugin on Pi Roam 1.11.0, and under Sushi's own board styles. None of it is in Sushi yet.

[gallery/canvas.html](../gallery/canvas.html) is a small canvas with all of it together, to try first. The work in it is scripted.

## Getting it in

Add `"bloody-svgs": "github:itama8/bloody-svgs"` to the plugin's own `dependencies`. Then:

```tsx
import { mountTools } from "bloody-svgs";
import { Bloody } from "bloody-svgs/react";

<Bloody mount={mountTools} label="Board" value={tools} onPick={run} />
```

- `Bloody` follows `value` and `state`. For anything else, take the handle with `handle={ref}`.
- A plugin's page is one script, so take these two from `whole`, which has their files inside: `bloody-svgs/keyboard/whole`
  (1.4 MB) and `bloody-svgs/stage/whole` (480 kB). A page that doesn't import them doesn't carry them.
- Sushi's page sets `color-scheme: light`. Remove that and the controls follow the person's choice.

## What to use for what

| Sushi needs | Now in Sushi | Use |
| --- | --- | --- |
| The bar: ask, with what is selected | `frontend/bar` | `Prompt`. The selection is its `items` |
| The conversation, with links to cards | the list in `frontend/bar` | `Talk`, as a room of the prompt. It reads `[[id]]` as Sushi writes it |
| Is it working, stuck or finished? | nothing | `Talk`'s `state` and `words`, and an `Area` round the thing itself |
| The prompt box as inbox | nothing | `Tasks`, as a room, and `badge` on its button |
| Add, mark, link, delete, undo | the `nav` in `Board.tsx` | `Tools` |
| Ask at a spot | nothing | `SpotMenu`, then `Prompt.compose()` |
| A question left on the thing it is about | nothing | `Question` |
| A draft to accept, a live area, something out of date | nothing | `Area` |
| Where the others are | the spans in `Board.tsx` | `Cursors` |
| Going back over results and drafts | the `Pick` in `design-panel.tsx` | `Timeline` |
| Jobs in the queue | nothing | `Steps` for one job's parts, `Tasks` for all of them |
| A tank, a pump, a valve to look into | nothing | `Stage` |

Pi Roam's own Elanor stays the better choice for forms, tables and settings pages, where the rest of the page is Elanor. The
long section and the treatment units are drawings of Sushi's own work, and belong in Sushi.

## On a board that pans and zooms

- Put `Area`, `Question` and `Cursors` in a layer over the board, not inside the part that is scaled, so words keep their size.
  Work out where they go from the camera.
- After a pan, call `area.fit()`, and `cursors.put(people)` instead of `set`, so they move with the board and don't glide.
- The prompt's host has a height and lies over the board. Only the box itself takes presses.

## Sending

`onSend` is done when its promise is, and keeps the draft if it throws. Sushi's `submit` answers false when nothing was sent, so:

```ts
onSend: async (text) => { if (!(await submit(text))) throw new Error("not sent"); }
```
