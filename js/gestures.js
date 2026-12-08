// Distances in CSS pixels, velocities in pixels per millisecond.
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const elastic = (value, limit) => value < 0 ? value * .16 : value > limit ? limit + (value - limit) * .16 : value;

export function spring(from, to, velocity, paint, done, immediate = false) {
  let frame, last, elapsed = 0, value = from, speed = clamp(velocity, -3, 3) * 1000;
  if (immediate || Math.abs(from - to) < .5) {
    paint(to);
    done();
    return () => {};
  }
  function tick(time) {
    const dt = Math.min((time - (last ?? time - 16)) / 1000, .032);
    last = time;
    elapsed += dt;
    // Substeps keep the spring stable on both 60 and 120 Hz displays.
    for (let step = dt; step > 0;) {
      const h = Math.min(.008, step);
      speed += ((to - value) * 330 - speed * 31) * h;
      value += speed * h;
      step -= h;
    }
    if (elapsed > .7 || (Math.abs(to - value) < .45 && Math.abs(speed) < 12)) {
      paint(to);
      done();
    } else {
      paint(value);
      frame = requestAnimationFrame(tick);
    }
  }
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}

export function track(element, handlers, axis = 'y') {
  let pointer, frame = 0, suppressClick = false;
  element.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || pointer) return;
    suppressClick = false;
    const context = handlers.prepare?.(event);
    if (context === false) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp,
      previous: axis === 'x' ? event.clientX : event.clientY, velocity: 0, context, intent: false };
    element.setPointerCapture(event.pointerId);
  });
  element.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
    const chosen = pointer.axis ?? (axis === 'both' ? (Math.abs(dx)>Math.abs(dy)?'x':'y') : axis);
    const delta = chosen === 'x' ? dx : dy, other = chosen === 'x' ? dy : dx;
    if (!pointer.intent) {
      if (Math.abs(other) > 8 && Math.abs(other) > Math.abs(delta)) {
        finish(event, true);
        return;
      }
      if (Math.abs(delta) < 5) return;
      pointer.intent = true;
      pointer.axis = chosen;
      pointer.previous = chosen === 'x' ? pointer.x : pointer.y;
      suppressClick = true;
    }
    const next = chosen === 'x' ? event.clientX : event.clientY;
    const dt = Math.max(1, event.timeStamp - pointer.time);
    const sample = clamp((next - pointer.previous) / dt, -3, 3);
    pointer.velocity = dt > 90 ? sample : pointer.velocity * .3 + sample * .7;
    Object.assign(pointer, { previous: next, time: event.timeStamp, delta });
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      if (pointer?.intent) handlers.move(pointer);
    });
  }, { passive: true });
  function finish(event, canceled = false) {
    if (pointer?.id !== event.pointerId) return;
    const state = pointer;
    pointer = null;
    cancelAnimationFrame(frame);
    frame = 0;
    if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
    if (event.timeStamp - state.time > 85) state.velocity = 0;
    if (state.intent && !canceled) handlers.move(state);
    handlers.end(state, canceled);
  }
  element.addEventListener('pointerup', finish);
  element.addEventListener('pointercancel', event => finish(event, true));
  element.addEventListener('lostpointercapture', event => finish(event, true));
  element.addEventListener('click', event => {
    if (suppressClick && event.detail !== 0) {
      event.preventDefault();
      event.stopImmediatePropagation();
      suppressClick = false;
    }
  }, true);
}
