/** What a part of a drawing can do when it plays. A drawing borrows these and never brings its own, so they all move alike.
 * `--ad` is when it starts. Everything is back where it began after two seconds, so a drawing can play again. */
export const moves = {
	write: { does: "Is written in, stays, and goes. For a `later` line.", time: "2s ease", at: "0%{stroke-dashoffset:1.02}22%,84%{stroke-dashoffset:0}100%{stroke-dashoffset:1.02}" },
	type: { does: "Is written in slowly, as typing is. For a `later` line, with a caret.", time: "2s ease-out", at: "0%{stroke-dashoffset:1.02}45%,86%{stroke-dashoffset:0}100%{stroke-dashoffset:1.02}" },
	caret: { does: "Runs ahead of a typed line, by `--go-x`.", time: "2s ease-out", at: "0%{transform:none;opacity:1}45%,70%{transform:translateX(var(--go-x));opacity:1}76%,82%{transform:translateX(var(--go-x));opacity:0}88%,100%{transform:none;opacity:1}" },
	rewrite: { does: "A line already there is rubbed out and written again.", time: "1.9s ease", at: "0%,16%{stroke-dashoffset:0}18%,36%{stroke-dashoffset:1.02}100%{stroke-dashoffset:0}" },
	grow: { does: "A line that is part drawn, from `--from`, reaches its full length.", time: "2s ease", at: "0%,42%{stroke-dashoffset:var(--from)}58%,88%{stroke-dashoffset:0}100%{stroke-dashoffset:var(--from)}" },
	flow: { does: "Something passes along a line.", time: "1.5s linear", at: "0%{stroke-dasharray:.1 .08;stroke-dashoffset:0}99%{stroke-dasharray:.1 .08;stroke-dashoffset:-1.08}100%{stroke-dasharray:1 2;stroke-dashoffset:0}" },
	fill: { does: "A bar fills from the left.", time: "1.8s cubic-bezier(.3,0,.2,1)", from: "0 50%", at: "0%,100%{transform:scaleX(.35)}40%,88%{transform:none}" },
	rise: { does: "A level rises from the bottom.", time: "2s cubic-bezier(.3,0,.2,1)", from: "50% 100%", at: "0%,48%{transform:none}62%,88%{transform:scaleY(2.6)}100%{transform:none}" },
	drop: { does: "Falls in from above and is gone inside.", time: "2s ease", hidden: true, at: "0%{opacity:0;transform:translateY(-4px)}12%,30%{opacity:1;transform:none}48%{opacity:1;transform:translateY(17px)}52%,100%{opacity:0;transform:translateY(17px)}" },
	land: { does: "Lands on what is below, with one small bounce.", time: "1.6s ease", at: "0%{opacity:0;transform:translateY(-10px)}28%{opacity:1;transform:none}38%{transform:translateY(-3px)}48%,100%{opacity:1;transform:none}" },
	receive: { does: "Lifts, then is pressed flat as it is taken in.", time: "2s ease", at: "0%,36%,100%{transform:none}12%{transform:translateY(-2px)}26%{transform:scale(.92)}" },
	send: { does: "Travels by `--go-x` and `--go-y`, and is taken in.", time: "1.9s ease", at: "0%{transform:none;opacity:1}38%{transform:translate(var(--go-x),var(--go-y));opacity:1}46%,96%{transform:translate(var(--go-x),var(--go-y));opacity:0}100%{transform:none;opacity:1}" },
	appear: { does: "Comes in beside something, and goes.", time: "2s ease", hidden: true, at: "0%,15%{opacity:0;transform:scale(.4)}30%,86%{opacity:1;transform:none}100%{opacity:0;transform:none}" },
	lift: { does: "Is lifted out and put to one side.", time: "1.5s ease", hidden: true, at: "0%{opacity:0;transform:none}25%{opacity:1;transform:translateY(-12px)}50%{opacity:1;transform:translate(14px,-14px)}62%,100%{opacity:0;transform:translate(14px,-14px)}" },
	flap: { does: "Swings open by `--turn` about its own hinge.", time: "2s ease", at: "0%,100%{transform:none}20%,80%{transform:rotate(var(--turn))}" },
	open: { does: "A door opens on its left edge.", time: "2s ease-in-out", from: "0 50%", at: "0%,8%{transform:none}28%,78%{transform:scaleX(.12)}92%,100%{transform:none}" },
	look: { does: "Eyes read a line below, left to right.", time: "2s ease-in-out", at: "0%,12%{transform:none}22%{transform:translate(-2.5px,2.5px)}48%{transform:translate(2.5px,2.5px)}60%,100%{transform:none}" },
	sweep: { does: "A beam passes down and back.", time: "2s ease-in-out", hidden: true, at: "0%,100%{opacity:0;transform:none}8%{opacity:1}30%{transform:translateY(12px)}50%{opacity:1;transform:none}58%{opacity:0}" },
	step: { does: "Waits faint, and shows when its turn comes.", time: "1.2s ease", faint: true, at: "0%,100%{opacity:.35}12%,80%{opacity:1}" },
	beat: { does: "Swells once, to say this is the one.", time: ".45s ease", at: "0%,100%{transform:none}50%{transform:scale(1.4)}" },
	stack: { does: "Lands on a pile, stays, and goes.", time: "1.9s ease .5s", at: "0%{opacity:0;transform:translateY(-12px)}30%{opacity:1;transform:none}40%{transform:translateY(-2px)}50%,85%{opacity:1;transform:none}100%{opacity:1;transform:none}" },
};

/** What the classes of a drawing mean. Two inks, and a pen that writes them. */
export const css = `.bs-art{display:block;overflow:visible}
.bs-art *{transform-box:fill-box;transform-origin:center}
.bs-art [transform]{transform-box:view-box;transform-origin:0 0}
.bs-art .ink{fill:none;stroke:var(--bs-ink);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;opacity:.86}
.bs-art .yours{fill:none;stroke:var(--bs-yours);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.bs-art .ink-fill{fill:var(--bs-ink);opacity:.66}
.bs-art .yours-fill{fill:var(--bs-yours)}
.bs-art .yours-tint{fill:var(--bs-yours);opacity:.35}
.bs-art .faint{opacity:.45}
.bs-art .solid{fill:var(--bs-paper);opacity:1}
.bs-art .later{stroke-dasharray:1 2;stroke-dashoffset:1.02}
.bs-pen .pen{stroke-dasharray:1 2;stroke-dashoffset:1.02}
.bs-pen .pop{opacity:0}
.bs-pen.is-on .pen{stroke-dashoffset:var(--from,0);transition:stroke-dashoffset 200ms cubic-bezier(.55,.05,.35,1) var(--d,0ms)}
.bs-pen.is-on .pop{opacity:1;transition:opacity 160ms ease var(--d,0ms)}
${Object.entries(moves).map(([name, { time, at, from, hidden, faint }]) => `@keyframes bs-${name}{${at}}.is-play .m-${name}{animation:bs-${name} ${time} both;animation-delay:var(--ad,${name === "stack" ? ".5s" : "0s"})${from ? `;transform-origin:${from}` : ""}}${hidden ? `.bs-art .m-${name}{opacity:0}` : ""}${faint ? `.bs-art .m-${name}{opacity:.35}` : ""}`).join("\n")}
@media (prefers-reduced-motion:reduce){.bs-pen .pen,.bs-pen.is-on .pen{stroke-dashoffset:var(--from,0);transition:none}.bs-pen .pop{opacity:1;transition:none}.is-play *{animation:none!important}}`;
