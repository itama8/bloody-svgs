/** The drawings. Each is one idea, on a 48 by 48 field with 7 clear all round, readable at 54 pixels.
 *
 * What a shape is, says its class, and never a colour:
 *   ink, ink-fill          the app: structure, objects, machines
 *   yours, yours-fill, yours-tint   the person: what they wrote, chose or own
 *   faint                  ink that steps back
 * How it appears:
 *   pen                    written in, like a stroke of a pen
 *   pop                    fades in, for fills and for groups that move
 *   later                  not there until the drawing plays
 * How it moves is an `m-` class from motion.js. `--ad` is when it starts. */
export const art = {
	helper: {
		shows: "A helper that reads your note and does it",
		use: "An agent. Also an empty state where one could help.",
		plays: "eyes read along, then it ticks",
		art: `
		<path class="ink pen" d="M 24 10 V 5.5" />
		<circle class="ink pen m-beat" style="--ad:1.1s" cx="24" cy="3.6" r="1.9" />
		<rect class="ink pen" x="11" y="10" width="26" height="21" rx="6" />
		<g class="pop"><g class="m-look"><circle class="ink-fill" cx="19" cy="19" r="2.1" /><circle class="ink-fill" cx="29" cy="19" r="2.1" /></g></g>
		<path class="ink pen m-beat" style="--ad:1.25s" d="M 20.5 25 Q 24 27.5 27.5 25" />
		<path class="yours pen" d="M 7 40 c 3 -2 5 2 8 0 s 5 -2 8 0 s 4 -1.6 7 0" />
		<path class="ink later m-write" style="--ad:1.05s" d="M 34 40 l 1.8 1.9 l 4 -4.6" />`,
	},
	payday: {
		shows: "Pay coming in and splitting into parts",
		use: "Budgets, shares, anything divided up.",
		plays: "the note lands and the bars fill",
		art: `
		<g class="m-receive">
		<rect class="ink pen" x="7" y="3" width="34" height="18" rx="2" />
		<circle class="ink pen faint" cx="24" cy="12" r="6" />
		<path class="yours pen" d="M 21.52 8.28 H 26.48 M 21.52 10.45 H 26.48 M 23.38 8.28 C 25.86 8.28 25.86 12.62 23.38 12.62 H 21.52 L 25.86 16.03" />
		</g>
		<path class="yours pen" d="M 6 29 c 1.6 -1.4 2.8 1.4 4.6 0 s 2.4 -1.2 3.6 0" />
		<path class="yours pen" d="M 6 36 c 1.6 -1.4 2.8 1.4 4.6 0" />
		<path class="yours pen" d="M 6 43 c 1.6 -1.4 2.8 1.4 4.6 0 s 1.6 -1 2.6 0" />
		<path class="ink pen faint" d="M 19 29 H 42 M 19 36 H 42 M 19 43 H 42" />
		<path class="ink pen m-fill" style="--ad:.35s" d="M 19 29 H 36" />
		<path class="ink pen m-fill" style="--ad:.55s" d="M 19 36 H 28" />
		<path class="ink pen m-fill" style="--ad:.75s" d="M 19 43 H 40" />`,
	},
	coins: {
		shows: "A share of a ring, and a stack of coins",
		use: "Spending against a whole.",
		plays: "the share is redrawn and a coin lands",
		art: `
		<circle class="ink pen" cx="18" cy="26" r="11" />
		<path class="yours pen m-rewrite" d="M 18 15 A 11 11 0 0 1 28.6 29" />
		<rect class="ink pen" x="31" y="35" width="12" height="4.5" rx="2" />
		<rect class="ink pen" x="31" y="29.5" width="12" height="4.5" rx="2" />
		<g class="pop"><rect class="ink m-stack" x="31" y="24" width="12" height="4.5" rx="2" /></g>`,
	},
	scan: {
		shows: "A box being scanned and counted",
		use: "Stock, imports, reading a code.",
		plays: "a beam passes and a mark is added",
		art: `
		<rect class="ink pen" x="5" y="12" width="26" height="28" rx="1.5" />
		<path class="ink pen" d="M 5 18 H 31 M 18 12 V 18" />
		<g class="pop"><path class="ink-fill" d="M 10 24 h 1.4 v 10 h -1.4 Z M 12.6 24 h .8 v 10 h -.8 Z M 14.6 24 h 2 v 10 h -2 Z M 17.8 24 h .8 v 10 h -.8 Z M 19.8 24 h 1.4 v 10 h -1.4 Z M 22.4 24 h .8 v 10 h -.8 Z M 24.4 24 h 1.6 v 10 h -1.6 Z" /></g>
		<g class="m-sweep"><path class="yours" d="M 7 23 H 29" /></g>
		<path class="yours pen" d="M 37 14 V 21 M 40 14 V 21 M 43 14 V 21" />
		<path class="yours later m-write" style="--ad:1s" d="M 37 27 V 34" />`,
	},
	walk: {
		shows: "Paw prints along a planned route",
		use: "A route, a journey, steps done in order.",
		plays: "prints step along the line",
		art: `
		<path class="yours pen" d="M 6 41 C 14 34 8 26 18 23 S 32 20 36 8" />
		<circle class="yours pen" cx="36" cy="8" r="2.6" />
		<g class="pop">
		<g class="m-step" style="--ad:.1s" transform="translate(10.5 36.5) rotate(40)"><ellipse class="ink-fill" cx="0" cy="1" rx="2.1" ry="1.7" /><circle class="ink-fill" cx="-1.6" cy="-1.8" r=".9" /><circle class="ink-fill" cx="0" cy="-2.5" r=".9" /><circle class="ink-fill" cx="1.6" cy="-1.8" r=".9" /></g>
		<g class="m-step" style="--ad:.4s" transform="translate(16 28) rotate(10)"><ellipse class="ink-fill" cx="0" cy="1" rx="2.1" ry="1.7" /><circle class="ink-fill" cx="-1.6" cy="-1.8" r=".9" /><circle class="ink-fill" cx="0" cy="-2.5" r=".9" /><circle class="ink-fill" cx="1.6" cy="-1.8" r=".9" /></g>
		<g class="m-step" style="--ad:.7s" transform="translate(25 17.5) rotate(60)"><ellipse class="ink-fill" cx="0" cy="1" rx="2.1" ry="1.7" /><circle class="ink-fill" cx="-1.6" cy="-1.8" r=".9" /><circle class="ink-fill" cx="0" cy="-2.5" r=".9" /><circle class="ink-fill" cx="1.6" cy="-1.8" r=".9" /></g>
		<g class="m-step" style="--ad:1s" transform="translate(35 17) rotate(25)"><ellipse class="ink-fill" cx="0" cy="1" rx="2.1" ry="1.7" /><circle class="ink-fill" cx="-1.6" cy="-1.8" r=".9" /><circle class="ink-fill" cx="0" cy="-2.5" r=".9" /><circle class="ink-fill" cx="1.6" cy="-1.8" r=".9" /></g>
		</g>
		<path class="ink later m-write" style="--ad:1.3s" d="M 40 4 l 1.6 1.7 l 3.4 -4" />`,
	},
	tally: {
		shows: "Lines jotted down and added up",
		use: "Lists that total. Estimates, expenses.",
		plays: "two lines are written and the total grows",
		art: `
		<rect class="ink pen" x="8" y="4" width="32" height="40" rx="2" />
		<path class="yours pen" d="M 12 11 c 2 -1.6 3.5 1.6 6 0 s 3 -1.6 5 0" />
		<path class="yours pen" d="M 31 11 H 36" />
		<path class="yours pen" d="M 12 18 c 2 -1.6 3.5 1.6 6 0 s 2 -1.2 3 0" />
		<path class="yours pen" d="M 29 18 H 36" />
		<path class="yours later m-write" style="--ad:.1s" d="M 12 25 c 2 -1.6 3.5 1.6 6 0 s 3 -1.6 6 0" />
		<path class="yours later m-write" style="--ad:.5s" d="M 32 25 H 36" />
		<path class="ink pen" d="M 12 30 H 36" />
		<path class="ink pen" d="M 13.52 33.28 H 18.48 M 13.52 35.45 H 18.48 M 15.38 33.28 C 17.86 33.28 17.86 37.62 15.38 37.62 H 13.52 L 17.86 41.03" />
		<path class="ink pen m-grow" style="--from:.25" d="M 36 37 H 22" />`,
	},
	jars: {
		shows: "Named jars with something in each",
		use: "Amounts kept apart, each with a level.",
		plays: "a coin drops and one jar rises",
		art: `
		<path class="ink pen faint" d="M 3 43 H 45" />
		<g class="pop">
		<rect class="yours-tint" x="7.5" y="31" width="7" height="9.5" rx="1" />
		<rect class="yours-tint m-rise" x="20.5" y="36" width="7" height="4.5" rx="1" />
		<rect class="yours-tint" x="33.5" y="26" width="7" height="14.5" rx="1" />
		</g>
		<rect class="ink pen" x="6" y="20" width="10" height="22" rx="2.5" />
		<rect class="ink pen" x="19" y="20" width="10" height="22" rx="2.5" />
		<rect class="ink pen" x="32" y="20" width="10" height="22" rx="2.5" />
		<path class="ink pen" d="M 7.5 17 H 14.5 M 20.5 17 H 27.5 M 33.5 17 H 40.5" />
		<g class="m-drop"><circle class="yours" cx="24" cy="6" r="5.6" /><path class="yours" d="M 21.8 2.7 H 26.2 M 21.8 4.62 H 26.2 M 23.45 2.7 C 25.65 2.7 25.65 6.55 23.45 6.55 H 21.8 L 25.65 9.57" /></g>`,
	},
	network: {
		shows: "A request passing out to three others",
		use: "One thing asking several. Links, agents, services.",
		plays: "a dot arrives and the edges flow",
		art: `
		<path class="ink pen m-flow" d="M20.6 27.4 L12.3 35.7" />
		<path class="ink pen m-flow" d="M27.4 27.4 L35.7 35.7" />
		<path class="ink pen m-flow" d="M27.4 20.6 L35.7 12.3" />
		<circle class="ink pen m-beat" style="--ad:.62s" cx="24" cy="24" r="4.8" />
		<circle class="ink pen m-beat" style="--ad:1s" cx="10" cy="38" r="3.2" />
		<circle class="ink pen m-beat" style="--ad:1.12s" cx="38" cy="38" r="3.2" />
		<circle class="ink pen m-beat" style="--ad:1.24s" cx="38" cy="10" r="3.2" />
		<g class="pop"><circle class="yours-fill m-send" style="--go-x:11px;--go-y:11px" cx="11" cy="11" r="2.6" /></g>`,
	},
	many: {
		shows: "Several notes being written at once",
		use: "Work going on side by side.",
		plays: "three lines are typed at their own pace",
		art: `
		<path class="yours pen" d="M 4 10 c 2 -1.6 3.5 1.6 6 0 s 3 -1.6 5 0" />
		<path class="yours pen" d="M 4 24 c 2 -1.6 3.5 1.6 6 0" />
		<path class="yours pen" d="M 4 38 c 2 -1.6 3.5 1.6 6 0 s 2 -1.2 3 0" />
		<path class="ink later m-type" style="--ad:.15s" d="M 17 10 H 36" />
		<path class="ink later m-type" style="--ad:.3s" d="M 12 24 H 40" />
		<path class="ink later m-type" style="--ad:.05s" d="M 15 38 H 32" />
		<g class="pop">
		<g class="m-caret" style="--ad:.15s;--go-x:19px"><path class="ink" d="M 17 6 V 14" /></g>
		<g class="m-caret" style="--ad:.3s;--go-x:28px"><path class="ink" d="M 12 20 V 28" /></g>
		<g class="m-caret" style="--ad:.05s;--go-x:17px"><path class="ink" d="M 15 34 V 42" /></g>
		</g>`,
	},
	mention: {
		shows: "Someone is mentioned and answers below",
		use: "Asking an agent or a person by name.",
		plays: "the answer is written under the question",
		art: `
		<path class="yours pen" d="M 13 16 m -2.6 0 a 2.6 2.6 0 1 0 5.2 0 a 2.6 2.6 0 1 0 -5.2 0 M 15.6 14 V 17.4 C 15.6 19.6 19 19.6 19 16 C 19 12 16.3 10 13 10 C 9.7 10 7 12.7 7 16 C 7 19.3 9.7 22 13 22 C 14.5 22 15.6 21.6 16.6 21" />
		<path class="yours pen" d="M 22 16 c 3 -2 5 2 8 0 s 4 -1.6 7 0" />
		<g class="m-appear"><circle class="ink" cx="40" cy="8" r="5" /><path class="ink-fill" d="M 40 5 L 40.8 7.2 L 43 8 L 40.8 8.8 L 40 11 L 39.2 8.8 L 37 8 L 39.2 7.2 Z" /></g>
		<path class="ink later m-write" style="--ad:.7s" d="M 7 30 H 38" />
		<path class="ink later m-write" style="--ad:1s" d="M 7 37 H 31" />`,
	},
	boxes: {
		shows: "Two boxes and one landing on top",
		use: "Packages, deliveries, adding to a pile.",
		plays: "the top box lands",
		art: `
		<rect class="ink pen" x="5" y="25" width="18" height="16" rx="1.5" />
		<rect class="ink pen" x="25" y="25" width="18" height="16" rx="1.5" />
		<path class="ink pen faint" d="M 14 25 V 30 M 34 25 V 30" />
		<g class="m-land">
		<rect class="ink pen" x="14" y="8" width="20" height="16" rx="1.5" />
		<path class="ink pen faint" d="M 24 8 V 13" />
		<path class="yours pen" d="M 18 18 h 7" />
		</g>`,
	},
	unpack: {
		shows: "A box opening into a list",
		use: "Import, extract, take apart.",
		plays: "the flaps open and the contents become lines",
		art: `
		<g class="pop"><g class="m-lift" style="--ad:.35s"><circle class="ink" cx="11" cy="28" r="3" /></g><g class="m-lift" style="--ad:.5s"><rect class="ink" x="15" y="25" width="5" height="6" rx="1" /></g></g>
		<rect class="ink pen" x="4" y="24" width="20" height="18" rx="1.5" />
		<path class="ink pen m-flap" style="--turn:-115deg;transform-origin:0 100%" d="M 4 24 L 13.6 21.5" />
		<path class="ink pen m-flap" style="--turn:115deg;transform-origin:100% 100%" d="M 24 24 L 14.4 21.5" />
		<path class="ink pen faint" d="M 4 30 H 24" />
		<path class="yours pen" d="M 30 12 c 2 -1.4 3.2 1.4 5 0 s 3 -1.4 5 0" />
		<path class="yours later m-write" style="--ad:.75s" d="M 30 20 c 2 -1.4 3.2 1.4 5 0 s 2 -1 4 0" />
		<path class="yours later m-write" style="--ad:1s" d="M 30 28 c 2 -1.4 3.2 1.4 5 0 s 3 -1.4 6 0" />
		<path class="ink pen faint" d="M 27 7 V 33" />`,
	},
	fridge: {
		shows: "A fridge with one thing to use first",
		use: "What is kept, and what will not keep.",
		plays: "the door opens on one marked thing",
		art: `
		<path class="ink pen faint" d="M 14 27 H 34 M 14 35 H 34" />
		<g class="pop">
		<rect class="ink" x="16" y="21" width="5" height="6" rx="1" />
		<circle class="ink" cx="27" cy="24.5" r="2.5" />
		<rect class="ink" x="16" y="30" width="6" height="5" rx="1" />
		<g class="m-beat" style="--ad:1.05s"><rect class="ink" x="26" y="29" width="5" height="6" rx="1" /><path class="yours" d="M 25 31.5 H 32" /></g>
		</g>
		<rect class="ink pen" x="12" y="4" width="24" height="40" rx="3" />
		<path class="ink pen" d="M 12 16 H 36 M 15.5 8 V 12.5" />
		<g class="pop"><g class="m-open"><rect class="ink solid" x="12" y="16" width="24" height="28" rx="2" /><path class="ink" d="M 15.5 20 V 28" /></g></g>`,
	},
};
