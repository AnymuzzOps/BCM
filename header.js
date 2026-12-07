const positionKey = 'bcm.header-position.v1';
const edgeGap = 8;
const snapDistance = 32;
const dragThreshold = 4;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function loadPosition() {
  try {
    const saved = JSON.parse(localStorage.getItem(positionKey));
    if (saved && [saved.x, saved.y].every(value => Number.isFinite(value) && value >= 0 && value <= 1)
      && [null, 'top', 'bottom'].includes(saved.dock)) return saved;
  } catch {
    // Privacy settings or invalid storage can leave the bar in its default position.
  }
  return null;
}

function savePosition(saved) {
  try {
    if (saved) localStorage.setItem(positionKey, JSON.stringify(saved));
    else localStorage.removeItem(positionKey);
  } catch {
    // Movement also works with storage disabled.
  }
}

function transform({ x, y }) {
  return `translate3d(${x}px, ${y}px, 0)`;
}

export function initDraggableHeader() {
  const header = document.querySelector('.header');
  const bar = header?.querySelector('.header-inner');
  const grip = header?.querySelector('.header-grip');
  const glass = header?.querySelector('[data-glass-kind="header"]');
  const status = header?.querySelector('.header-status');
  if (!bar || !grip || !status) return;

  const root = document.documentElement;
  const viewport = window.visualViewport;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const compactWidth = matchMedia('(max-width: 38rem)');
  let resting = loadPosition();
  let layoutWidth = root.clientWidth;
  let bounds;
  let position;
  let drag;
  let keyboard;
  let lastTouchTap;
  let dragFrame = 0;
  let geometryFrame = 0;
  let motion = null;
  let anchorPadding = '';
  let lastOpticalUpdate = -Infinity;

  function measure() {
    const style = getComputedStyle(header);
    const safe = side => parseFloat(style.getPropertyValue(`--header-safe-${side}`)) || 0;
    const left = (viewport?.offsetLeft ?? 0) + safe('left') + edgeGap;
    const top = (viewport?.offsetTop ?? 0) + safe('top') + edgeGap;
    const visibleWidth = Math.min(viewport?.width ?? root.clientWidth, root.clientWidth - (viewport?.offsetLeft ?? 0)) - safe('left') - safe('right') - 2 * edgeGap;
    const visibleHeight = Math.min(viewport?.height ?? root.clientHeight, root.clientHeight - (viewport?.offsetTop ?? 0)) - safe('top') - safe('bottom') - 2 * edgeGap;
    header.style.setProperty('--header-visible-width', `${Math.max(1, visibleWidth)}px`);
    header.toggleAttribute('data-compact', visibleWidth < 575 && !compactWidth.matches);
    const size = { width: bar.offsetWidth, height: bar.offsetHeight };
    bounds = {
      left, top,
      right: Math.max(left, left + visibleWidth - size.width),
      bottom: Math.max(top, top + visibleHeight - size.height),
      height: visibleHeight,
    };
    if (root.clientWidth !== layoutWidth) {
      layoutWidth = root.clientWidth;
      header.style.setProperty('--header-slot-height', `${size.height + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)}px`);
    }
  }

  function constrain({ x, y }) {
    return { x: clamp(x, bounds.left, bounds.right), y: clamp(y, bounds.top, bounds.bottom) };
  }

  function fromSaved(saved) {
    const x = bounds.left + (bounds.right - bounds.left) * saved.x;
    const y = saved.dock === 'top' ? bounds.top : saved.dock === 'bottom' ? bounds.bottom
      : bounds.top + (bounds.bottom - bounds.top) * saved.y;
    return { x, y };
  }

  function toSaved(point, dock) {
    return {
      x: bounds.right === bounds.left ? (resting?.x ?? .5) : clamp((point.x - bounds.left) / (bounds.right - bounds.left), 0, 1),
      y: bounds.bottom === bounds.top ? (resting?.y ?? .5) : clamp((point.y - bounds.top) / (bounds.bottom - bounds.top), 0, 1),
      dock,
    };
  }

  function applyPosition(point) {
    if (position?.x === point.x && position.y === point.y) return;
    position = point;
    header.style.setProperty('--header-x', `${point.x}px`);
    header.style.setProperty('--header-y', `${point.y}px`);
    // Keep the compositor-led drag responsive while the optics sample the moving backdrop.
    const now = performance.now();
    if (!drag?.moved || now - lastOpticalUpdate >= 65) {
      glass?.dispatchEvent(new Event('glass-measure'));
      lastOpticalUpdate = now;
    }
  }

  function adjustAnchorPadding() {
    let next = '';
    if (header.hasAttribute('data-floating') && position && resting?.dock !== 'bottom') {
      const height = bar.offsetHeight;
      const style = getComputedStyle(header);
      const base = height + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      const top = position.y - (viewport?.offsetTop ?? 0);
      const bottom = top + height;
      if (top < base + 72 && bottom >= base && bottom + 92 < bounds.height) next = `${Math.ceil(bottom + 16)}px`;
    }
    if (anchorPadding === next) return;
    anchorPadding = next;
    if (next) root.style.setProperty('--header-anchor-padding', next);
    else root.style.removeProperty('--header-anchor-padding');
    header.dispatchEvent(new Event('headergeometrychange'));
  }

  function enableFloating() {
    if (header.hasAttribute('data-floating')) return;
    const rect = bar.getBoundingClientRect();
    header.style.setProperty('--header-slot-height', `${header.offsetHeight}px`);
    header.dataset.floating = '';
    measure();
    applyPosition(constrain({ x: rect.left, y: rect.top }));
  }

  function cancelMotion() {
    if (!motion) return;
    const rect = bar.getBoundingClientRect();
    const active = motion;
    motion = null;
    active.cancel();
    applyPosition({ x: rect.left, y: rect.top });
  }

  function settle(point, done = () => {}) {
    const start = position;
    applyPosition(point);
    if (reducedMotion.matches || typeof bar.animate !== 'function'
      || Math.hypot(start.x - point.x, start.y - point.y) < 1) {
      done();
      return;
    }
    header.dispatchEvent(new Event('glass-follow'));
    const animation = bar.animate([{ transform: transform(start) }, { transform: transform(point) }], {
      duration: 235,
      easing: 'cubic-bezier(.22,.75,.25,1)',
    });
    motion = animation;
    animation.finished.then(() => {
      if (motion !== animation) return;
      motion = null;
      glass?.dispatchEvent(new Event('glass-measure'));
      done();
    }, () => {});
  }

  function updateDock(dock) {
    if (dock) header.dataset.dock = dock;
    else delete header.dataset.dock;
  }

  function commit(point, dock = null) {
    resting = toSaved(point, dock);
    savePosition(resting);
    updateDock(dock);
    settle(point);
    glass?.dispatchEvent(new Event('glass-measure'));
    adjustAnchorPadding();
    status.textContent = dock === 'top' ? 'Barra fijada arriba.'
      : dock === 'bottom' ? 'Barra fijada abajo.' : 'Posición de la barra guardada.';
  }

  function reset() {
    cancelMotion();
    const previous = position;
    resting = null;
    savePosition(null);
    updateDock(null);
    if (!header.hasAttribute('data-floating')) return;
    delete header.dataset.floating;
    delete header.dataset.compact;
    const target = bar.getBoundingClientRect();
    header.style.setProperty('--header-slot-height', `${header.offsetHeight}px`);
    header.dataset.floating = '';
    applyPosition(previous);
    settle({ x: target.left, y: target.top }, () => {
      delete header.dataset.floating;
      delete header.dataset.compact;
      position = null;
      adjustAnchorPadding();
      glass?.dispatchEvent(new Event('glass-measure'));
    });
    status.textContent = 'Barra devuelta a su posición original.';
  }

  function snap(point) {
    let { x, y } = constrain(point);
    const towardBottom = bounds.bottom - y < y - bounds.top;
    const edge = towardBottom ? bounds.bottom : bounds.top;
    const dock = Math.abs(y - edge) <= snapDistance ? (towardBottom ? 'bottom' : 'top') : null;
    if (dock) y = edge;
    const xEdge = bounds.right - x < x - bounds.left ? bounds.right : bounds.left;
    if (Math.abs(x - xEdge) <= snapDistance) x = xEdge;
    return { point: { x, y }, dock };
  }

  function restore(saved) {
    if (!saved) {
      reset();
      return;
    }
    resting = saved;
    updateDock(saved.dock);
    settle(fromSaved(saved));
    adjustAnchorPadding();
  }

  function finishKeyboard(cancel = false) {
    if (!keyboard) return;
    const before = keyboard.saved;
    keyboard = null;
    grip.setAttribute('aria-pressed', 'false');
    if (cancel) {
      restore(before);
      status.textContent = 'Movimiento cancelado.';
    } else {
      const { point, dock } = snap(position);
      commit(point, dock);
    }
  }

  function renderDrag() {
    dragFrame = 0;
    if (!drag?.moved) return;
    applyPosition(constrain({ x: drag.x, y: drag.y }));
  }

  function finishDrag(event, cancel = false) {
    if (!drag || event.pointerId !== drag.id) return;
    if (dragFrame) cancelAnimationFrame(dragFrame);
    renderDrag();
    const { moved, saved } = drag;
    drag = null;
    delete header.dataset.dragging;
    if (grip.hasPointerCapture(event.pointerId)) grip.releasePointerCapture(event.pointerId);
    if (cancel) {
      if (moved) restore(saved);
      return;
    }
    if (moved) {
      lastTouchTap = null;
      const { point, dock } = snap(position);
      commit(point, dock);
    } else if (event.pointerType === 'touch') {
      const time = performance.now();
      if (lastTouchTap && time - lastTouchTap.time <= 360
        && Math.hypot(event.clientX - lastTouchTap.x, event.clientY - lastTouchTap.y) < 20) {
        lastTouchTap = null;
        reset();
      } else {
        lastTouchTap = { time, x: event.clientX, y: event.clientY };
      }
    }
  }

  grip.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    finishKeyboard();
    drag = { id: event.pointerId, saved: resting, pointerX: event.clientX, pointerY: event.clientY, moved: false };
    grip.setPointerCapture(event.pointerId);
  });

  grip.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.pointerX;
    const dy = event.clientY - drag.pointerY;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < dragThreshold) return;
      cancelMotion();
      enableFloating();
      drag.start = position;
      drag.moved = true;
      header.dataset.dragging = '';
      updateDock(null);
    }
    drag.x = drag.start.x + dx;
    drag.y = drag.start.y + dy;
    if (!dragFrame) dragFrame = requestAnimationFrame(renderDrag);
  });

  grip.addEventListener('pointerup', event => finishDrag(event));
  grip.addEventListener('pointercancel', event => finishDrag(event, true));
  grip.addEventListener('lostpointercapture', event => finishDrag(event, true));
  grip.addEventListener('dblclick', reset);
  grip.addEventListener('click', event => {
    if (event.detail !== 0) return;
    if (keyboard) {
      finishKeyboard();
      return;
    }
    cancelMotion();
    enableFloating();
    keyboard = { saved: resting };
    grip.setAttribute('aria-pressed', 'true');
    status.textContent = 'Usa las flechas para mover la barra.';
  });

  grip.addEventListener('keydown', event => {
    if (event.key === 'Home' && !event.ctrlKey) {
      event.preventDefault();
      keyboard = null;
      grip.setAttribute('aria-pressed', 'false');
      reset();
    } else if (keyboard && event.key === 'Escape') {
      event.preventDefault();
      finishKeyboard(true);
    } else if (keyboard && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      const step = event.shiftKey ? 40 : 12;
      const x = position.x + (event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0);
      const y = position.y + (event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0);
      applyPosition(constrain({ x, y }));
    }
  });
  grip.addEventListener('blur', () => finishKeyboard());

  function scheduleGeometry() {
    if (geometryFrame || !header.hasAttribute('data-floating')) return;
    geometryFrame = requestAnimationFrame(() => {
      geometryFrame = 0;
      if (!header.hasAttribute('data-floating')) return;
      measure();
      if (drag?.moved || keyboard || motion) applyPosition(constrain(position));
      else if (resting) applyPosition(fromSaved(resting));
      adjustAnchorPadding();
    });
  }

  window.addEventListener('resize', scheduleGeometry, { passive: true });
  viewport?.addEventListener('resize', scheduleGeometry, { passive: true });
  viewport?.addEventListener('scroll', scheduleGeometry, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(scheduleGeometry).observe(bar);

  grip.hidden = false;
  if (resting) {
    enableFloating();
    applyPosition(fromSaved(resting));
    updateDock(resting.dock);
    adjustAnchorPadding();
  }
}
