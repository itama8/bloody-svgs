# The language

**Ink says what a thing is. Liquid says what is happening to it.**

A jar is ink. How full it is, is liquid. A button is paper and words. That it is working is liquid. If nothing is happening
to a thing, it has no liquid: a tile, an icon and a heading are ink alone.

## One colour, one meaning

| Colour | Means | Never |
| --- | --- | --- |
| `yours` | The person: what they chose, wrote or put in | The app's own things, or decoration |
| `ink` | The app: structure, outlines, words | |
| `ask` gold | Needs you. The one thing allowed to stand out | Emphasis, a warning in general, a brand colour |
| `still` grey | Stopped | Disabled, or unimportant |

Colours are tokens named `--bs-…`, and `src/tokens.js` says what each means. An app may change what `yours` looks like. It
may not change what it means.

## What the liquid says

| It is | So |
| --- | --- |
| Lying somewhere | This is the one chosen |
| At a level | This is how much |
| Churning | Working |
| Frozen and grey | Stopped. It keeps its shape, so you see how far it got |
| Calm | Done, or nothing to say. It does not move at all |
| Gold | It needs you |

Never use colour or movement alone for any of these. Say it in words as well, on screen or to a screen reader.

## How the liquid is made

- **It is dots, not a fill with a pattern.** Each dot owns a share of the volume and travels with it.
- **The dots are big enough to jostle.** That slight clunkiness is the character. Don't make them smaller or smoother.
- **It has three layers of shade**, deep below and pale on top, with waves where they meet. That gives it a body.
- **Where there are words, the dots draw closer and deepen.** Never put a box behind the words.

## How it moves

Wild inside, exact outside. The dots are free, and the edge lands where it was sent.

- It moves because a person or the work moved it. Nothing moves to be looked at.
- It answers at once, and starts from where the finger is.
- The container reaches first. A switch stretches toward where its button is going, and then the button arrives.
- Liquid doesn't slide or fade. It sinks, runs along the floor and rises, or it shoots up and drains away.
- Anything can be caught halfway and sent elsewhere.
- Then it rests. A page where nothing is happening draws nothing.
- For a person who asked for less movement, everything goes straight to where it is going.

`setFeel({ pace, chaos, give })` tunes this for the whole page. No control has a feel of its own.

## How much is right

- On a screen, one thing churns: the work the person is waiting for.
- One thing is gold. If two things need the person, show the first.
- If liquid would say nothing, leave it out. Most of an app is ink and words.

## Words

Say what happened, to a person, in few words: "Stopped. Press to carry on". An amount has its unit and its limit: "₹9k of ₹20k".

## What a machine checks

`npm run check` refuses a colour outside the tokens, a colour pair that is hard to read, an easing or a clock of a control's own, a control
that doesn't say when to use it, and a drawing outside its field. The rest of this page is for you to judge.
