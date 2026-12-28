/** Every value the design decides, and what each one means. Nothing else in the library may hold a colour.
 * A page overrides any of them in CSS: `:root { --bs-yours: rebeccapurple }`. They follow the page's `color-scheme`. */
export const tokens = {
	ink: { value: "light-dark(#253443, #e8ebee)", means: "The app. Structure, outlines, words." },
	quiet: { value: "light-dark(#5d6b78, #98a3ad)", means: "The app, speaking low. Hints, units, what is not chosen." },
	paper: { value: "light-dark(#ffffff, #1b2026)", means: "What a raised control is made of." },
	rule: { value: "light-dark(#dde2e4, #323a42)", means: "The edge of paper." },
	well: { value: "color-mix(in srgb, var(--bs-ink) 9%, transparent)", means: "An empty hollow that liquid can fill." },
	yours: { value: "light-dark(#995c44, #cd8f6d)", means: "The person. What they chose, wrote or put in, as a drawn line." },
	"yours-deep": { value: "#8b4f39", means: "The person's liquid: the bottom layer, and behind words." },
	"yours-mid": { value: "#9c5e45", means: "The person's liquid: the middle layer." },
	"yours-light": { value: "#c58d69", means: "The person's liquid: the top layer, and dots that move fast." },
	"yours-edge": { value: "#7f4531", means: "The thin edge that keeps words readable on their liquid." },
	on: { value: "#fff4eb", means: "Words and marks lying in liquid." },
	ask: { value: "light-dark(#875c00, #dca93f)", means: "Needs you. The only colour allowed to stand out, as a line or a word." },
	"ask-deep": { value: "#c08a20", means: "Needs you, as liquid: the bottom layer." },
	"ask-mid": { value: "#d3a03a", means: "Needs you, as liquid: the middle layer." },
	"ask-light": { value: "#edc878", means: "Needs you, as liquid: the top layer." },
	"on-ask": { value: "#2a1c05", means: "Marks lying in liquid that needs you." },
	"still-deep": { value: "#6d645d", means: "Stopped, as liquid: the bottom layer. Drained of colour and not moving." },
	"still-mid": { value: "#80766e", means: "Stopped, as liquid: the middle layer." },
	"still-light": { value: "#9a9088", means: "Stopped, as liquid: the top layer." },
	"still-edge": { value: "#57504a", means: "The thin edge that keeps words readable on stopped liquid." },
	font: { value: "system-ui, sans-serif", means: "Words." },
};
/** Other sets of the person's colour. The meanings stay the same. Use `<html data-bs-theme="notepad">`. */
export const themes = {
	notepad: {
		"yours": "light-dark(#1978cf, #5ea9f4)", "yours-deep": "#155a96", "yours-mid": "#1c6bb0", "yours-light": "#68aae6", "yours-edge": "#0f4576", "on": "#f3f9ff",
	},
};
const lines = (set) => Object.entries(set).map(([name, value]) => `--bs-${name}:${value.value ?? value}`).join(";");
export const css = `:where(:root,:host){${lines(tokens)}}${Object.entries(themes).map(([name, set]) => `:where([data-bs-theme="${name}"]){${lines(set)}}`).join("")}
.bs{color:var(--bs-ink);font:15px/1.45 var(--bs-font);-webkit-tap-highlight-color:transparent}
.bs,.bs *{box-sizing:border-box}
.bs button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;white-space:normal}
.bs button:is(:hover,:disabled,[aria-pressed]){background:none;opacity:1}
.bs :focus-visible,.bs:focus-visible{outline:2px solid var(--bs-yours);outline-offset:3px}
.bs-hold{touch-action:none;user-select:none;-webkit-user-select:none}
.bs-icon{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}
.bs-dots{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.bs-dry,.bs-wet{position:absolute;inset:0;pointer-events:none}
.bs-wet{color:var(--bs-on);clip-path:path("M0,0");text-shadow:0 0 2px var(--bs-yours-edge),0 0 2px var(--bs-yours-edge),0 0 3px var(--bs-yours-edge),0 0 5px var(--bs-yours-edge)}
.bs-wet .bs-icon{filter:drop-shadow(0 0 1px var(--bs-yours-edge)) drop-shadow(0 0 1.5px var(--bs-yours-edge))}`;
