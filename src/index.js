// The controls. Each is `mount…(element, options)`, and answers with `set` where there is something to set, and `destroy`.
export { mountArea } from "./components/area.js";
export { mountCursors } from "./components/cursors.js";
export { mountKnob } from "./components/knob.js";
export { mountMark } from "./components/mark.js";
export { mountMenu } from "./components/menu.js";
export { mountNav } from "./components/nav.js";
export { mountPath } from "./components/path.js";
export { mountPrompt } from "./components/prompt.js";
export { mountQuestion } from "./components/question.js";
export { mountSlider } from "./components/slider.js";
export { mountSpotMenu } from "./components/spot-menu.js";
export { mountSteps } from "./components/steps.js";
export { mountSwitch } from "./components/switch.js";
export { mountTalk } from "./components/talk.js";
export { mountTasks } from "./components/tasks.js";
export { mountTile } from "./components/tile.js";
export { mountTimeline } from "./components/timeline.js";
export { mountTools } from "./components/tools.js";
export { mountTouchprints } from "./components/touchprints.js";
export { mountVessel } from "./components/vessel.js";
export { mountWorkButton } from "./components/work-button.js";
// The artwork, and how everything responds.
export { addDrawings, drawing } from "./drawings/index.js";
export { addIcons, icon } from "./icons.js";
export { FEEL, setFeel } from "./parts/feel.js";
export { repaint } from "./parts/liquid.js";
