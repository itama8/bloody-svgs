import { icon } from "../icons.js";
import { Bead } from "../parts/bead.js";
import { esc, scope } from "../parts/host.js";

export const about = {
	use: "A question left on the thing it is about, with the answers to choose from. The person can also write their own.",
	avoid: "Asking what the work could find out by itself. Two on one screen: show the first.",
	liquid: "Gold beside the question while it waits. Once answered it turns to the person's own and runs to what they chose.",
	options: {
		text: "The question, in a sentence.",
		why: "What it changes, or why it can't be worked out. One line.",
		choices: "[{ id, label, note? }].",
		other: "What the field for an answer of their own says, such as Something else. Without it there is none.",
		value: "The answer it already has: a choice's id, or their own words.",
		onAnswer: "(answer, own) => void. `own` is true when they are the person's own words.",
	},
	handle: { set: "(answer | null) answers it, or opens it again, without calling onAnswer." },
	example: 'mountQuestion(host, { text: "Which size below MH-4?", why: "Both carry the flow. The larger needs less slope.", choices: [{ id: "225", label: "225 mm" }, { id: "300", label: "300 mm", note: "0.4 m shallower" }], other: "Something else", onAnswer: carryOn })',
};
const css = `.bs-question{position:relative;padding:14px 14px 10px;background:var(--bs-paper);border:1px solid var(--bs-rule);border-radius:18px;box-shadow:0 5px 22px #3a2e280f}
.bs-question p{margin:0;padding-left:32px;font-weight:600;overflow-wrap:anywhere}
.bs-question p+small{display:block;padding:2px 0 0 32px}
.bs-question small{font-size:13px;font-weight:400;color:var(--bs-quiet)}
.bs-question .all{display:grid;gap:2px;margin-top:8px}
.bs.bs-question .all button{display:flex;flex-wrap:wrap;align-items:center;gap:0 10px;min-height:44px;padding:8px 12px 8px 32px;border-radius:13px;text-align:left}
.bs.bs-question .all button:hover:not([aria-pressed=true]){background:var(--bs-well)}
.bs.bs-question .all button[aria-pressed=true]{color:var(--bs-yours);font-weight:600}
.bs-question.is-answered .all button[aria-pressed=false]{color:var(--bs-quiet)}
.bs-question form{display:flex;align-items:center;padding-left:32px}
.bs-question input{flex:1;min-width:0;height:44px;padding:0;border:0;border-bottom:1px solid var(--bs-rule);border-radius:0;outline:0;background:none;color:var(--bs-yours);font:16px var(--bs-font)}
.bs-question input::placeholder{color:var(--bs-quiet);opacity:1}
.bs.bs-question input:focus-visible{outline:0;border-color:var(--bs-yours)}
.bs.bs-question form button{display:grid;place-items:center;width:44px;height:44px;border-radius:22px;color:var(--bs-yours)}
.bs-question form button:disabled{color:var(--bs-quiet);cursor:default}
.bs-question button:focus-visible{outline-offset:-3px}
.bs-question .say{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;

/** @param {Element} host
 * @param {{ text: string, why?: string, choices?: { id: string, label: string, note?: string }[], other?: string, value?: string | null, onAnswer?: (answer: string, own: boolean) => void }} options
 * @returns {{ set(answer: string | null): void, destroy(): void }} */
export function mountQuestion(host, { text, why, choices = [], other, value = null, onAnswer = () => {} }) {
	const s = scope(host, "question", css), { el } = s;
	el.setAttribute("role", "group"); el.setAttribute("aria-label", text);
	el.innerHTML = `<p>${esc(text)}</p>${why ? `<small>${esc(why)}</small>` : ""}<div class="all">${choices.map((it) => `<button type="button" aria-pressed="false">${esc(it.label)}${it.note ? `<small>${esc(it.note)}</small>` : ""}</button>`).join("")}</div>${other ? `<form><input aria-label="${esc(other)}" placeholder="${esc(other)}" autocomplete="off"><button type="submit" aria-label="Answer" disabled>${icon("send")}</button></form>` : ""}<span class="say" role="status"></span>`;
	const title = el.querySelector("p"), buttons = [...el.querySelectorAll(".all button")], form = el.querySelector("form"), input = el.querySelector("input"), say = el.querySelector(".say"), bead = new Bead(s, el, { across: 26 });
	bead.wake = s.clock((dt) => bead.step(dt));
	const lies = () => { const i = choices.findIndex((it) => it.id === value), at = value === null ? title : (buttons[i] ?? form ?? title); return at === title ? title.offsetTop + 12 : at.offsetTop + at.offsetHeight / 2; };
	const set = (answer) => {
		value = answer;
		const i = choices.findIndex((it) => it.id === answer), own = answer !== null && i < 0;
		if (own && !input) throw new RangeError(`Question has no choice "${esc(answer)}"`);
		buttons.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
		el.classList.toggle("is-answered", answer !== null);
		if (input) { if (own) input.value = answer; else if (answer !== null) input.value = ""; form.lastElementChild.disabled = !input.value.trim(); }
		const says = answer === null ? "Needs you" : `Answered: ${i < 0 ? answer : choices[i].label}`;
		if (say.textContent !== says) say.textContent = says;
		bead.is(answer === null ? "ask" : "here"); bead.to(lies()); bead.wake();
	};
	const answer = (it, own) => { if (it === value) return; set(it); onAnswer(it, own); };
	buttons.forEach((b, i) => s.on(b, "click", () => answer(choices[i].id, false)));
	if (form) {
		s.on(input, "input", () => { form.lastElementChild.disabled = !input.value.trim(); });
		s.on(form, "submit", (e) => { e.preventDefault(); const words = input.value.trim(); if (words) answer(words, true); });
	}
	try { set(value); } catch (error) { s.end(); throw error; }
	s.resize(el, () => { bead.put(lies()); bead.wake(); });
	return { set, destroy: s.end };
}
