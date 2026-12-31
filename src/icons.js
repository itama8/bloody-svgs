import { esc } from "./parts/host.js";

/** Icons say what a control is about. A 24 grid, one line of 1.7, round ends, no fill, about 3 clear all round. */
export const icons = {
	canvas: '<rect x="3.5" y="4" width="10" height="8" rx="2"/><rect x="11" y="14" width="9.5" height="6" rx="2"/><path d="M8 12v3.500a2 2 0 0 0 2 2h1"/>',
	files: '<path d="M3.500 7a2 2 0 0 1 2-2h4l2 2.500h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
	chat: '<path d="M5.500 5h13a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H12l-4.500 3.500V17h-2a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/>',
	tasks: '<path d="M4 7l1.800 1.800L9 5.500M4 16l1.800 1.800L9 14.500M12.500 7.500H20M12.500 16.500H20"/>',
	people: '<circle cx="9" cy="8.5" r="3.3"/><path d="M3 19c.5-3.500 3-5 6-5s5.500 1.500 6 5M15.500 5.500a3.300 3.300 0 0 1 0 6M17.500 14.500c2 .6 3.200 2 3.500 4.500"/>',
	note: '<path d="M6 4h12a2 2 0 0 1 2 2v8l-6 6H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM14 20v-4a2 2 0 0 1 2-2h4"/>',
	table: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M3.500 10h17M9.500 10v9"/>',
	picture: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M4 16.500l4.500-4.500 4 4 2.500-2.500 5 4.500"/><circle cx="15.5" cy="9.3" r="1.2"/>',
	link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>',
	draw: '<path d="M4 20l1-4.500L16 4.500a2.100 2.100 0 0 1 3 0l.5.500a2.100 2.100 0 0 1 0 3L8.500 19z"/>',
	plus: '<path d="M12 5v14M5 12h14"/>',
	map: '<path d="M3 6.500 9 4l6 2.500L21 4v13.500L15 20l-6-2.500L3 20ZM9 4v13.500M15 6.500V20"/>',
	menu: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
	undo: '<path d="M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3"/>',
	bin: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 12.500h9l1-12.500M10.500 11v5M13.500 11v5"/>',
	fit: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
	block: '<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M8 12h8"/>',
	stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
	code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14"/>',
	drop: '<path d="M12 3.500c3.500 4 6 7 6 10.500a6 6 0 0 1-12 0c0-3.500 2.500-6.500 6-10.500z"/>',
	moon: '<path d="M19.500 14.500A8 8 0 1 1 9.500 4.500a6.500 6.500 0 0 0 10 10z"/>',
	send: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
};
/** Adds icons of your own, as the shapes inside a 24 by 24 drawing. Give it only artwork you trust: it is put in the page as it is. */
export function addIcons(more) { Object.assign(icons, more); }
/** An icon as SVG text. It is decoration: the control it sits in carries the name. */
export function icon(name) {
	if (!(name in icons)) throw new RangeError(`No icon "${esc(name)}". There are ${Object.keys(icons).join(", ")}. Add one with addIcons().`);
	return `<svg class="bs-icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
}
