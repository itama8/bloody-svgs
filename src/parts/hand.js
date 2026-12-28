/** The hand: from, how far, how fast. A pause before letting go forgets the speed. */
export function hand(el, { down, move, up }, signal) {
	const heard = { signal };
	let at;
	el.addEventListener("pointerdown", (e) => {
		if (at || e.button) return;
		at = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, vx: 0, vy: 0, t: e.timeStamp, dragged: false, target: e.target };
		if (down(at, e) === false) { at = undefined; return; }
		el.setPointerCapture(e.pointerId);
	}, heard);
	el.addEventListener("pointermove", (e) => {
		if (e.pointerId !== at?.id) return;
		const dt = Math.max(1, e.timeStamp - at.t), mix = 1 - Math.exp(-dt / 32);
		at.vx += (((e.clientX - at.x) / dt) * 1000 - at.vx) * mix;
		at.vy += (((e.clientY - at.y) / dt) * 1000 - at.vy) * mix;
		Object.assign(at, { x: e.clientX, y: e.clientY, t: e.timeStamp });
		at.dragged ||= Math.hypot(at.x - at.x0, at.y - at.y0) > 6;
		move?.(at, e);
	}, heard);
	const end = (cancelled) => (e) => {
		if (e.pointerId !== at?.id) return;
		const was = at;
		at = undefined;
		const fade = Math.exp(-(e.timeStamp - was.t) / 32);
		was.vx *= fade; was.vy *= fade;
		up?.(was, cancelled, e);
	};
	el.addEventListener("pointerup", end(false), heard);
	el.addEventListener("pointercancel", end(true), heard);
	el.addEventListener("lostpointercapture", end(true), heard);
}
