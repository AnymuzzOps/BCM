import { initDraggableHeader } from './header.js';

const projects = [
  {
    name: 'M&R Consultores',
    category: 'Página web corporativa',
    description: 'Sitio web corporativo desarrollado para una empresa de asesoría contable, tributaria y laboral, con un diseño profesional, navegación intuitiva y acceso a sus servicios.',
    image: './images/myr-consultores.webp',
    imageAlt: 'Captura completa del sitio de M&R Consultores',
    url: 'https://myrconsultores.cl/'
  }
];

const contacts = [
  { label: 'WhatsApp', url: '', icon: 'M4 20l1.4-4a8 8 0 1 1 3 2.8L4 20zm6-12c-2 1 1 6 4 6l1-1' },
  { label: 'Correo electrónico', url: '', icon: 'M3 6h18v12H3z M3 7l9 6 9-6' },
  { label: 'Instagram', url: '', icon: 'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm8 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm1.5-4.5h.01' }
];

const projectList = document.querySelector('#project-list');
const projectTemplate = document.querySelector('#project-template');

for (const project of projects) {
  const card = document.importNode(projectTemplate.content, true);
  const link = card.querySelector('a');
  link.href = project.url;
  link.setAttribute('aria-label', `Visitar sitio web de ${project.name} (abre en otra pestaña)`);
  card.querySelector('h3').textContent = project.name;
  card.querySelector('.category').textContent = project.category;
  card.querySelector('.project-description').textContent = project.description;
  const fallback = card.querySelector('.preview-fallback');
  fallback.textContent = new URL(project.url).hostname;

  if (project.image) {
    const preview = card.querySelector('.preview-scroll');
    const hint = card.querySelector('.preview-hint');
    const image = document.createElement('img');
    image.alt = project.imageAlt;
    image.width = 1895;
    image.height = 6637;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.className = 'pending';
    image.addEventListener('load', () => {
      image.classList.remove('pending');
      fallback.hidden = true;
      preview.tabIndex = 0;
      preview.setAttribute('role', 'region');
      preview.setAttribute('aria-label', `Vista previa desplazable de ${project.name}`);
      hint.hidden = false;
      preview.addEventListener('scroll', () => hint.classList.add('dismissed'), { once: true, passive: true });
    }, { once: true });
    image.addEventListener('error', () => image.remove(), { once: true });
    image.src = project.image;
    preview.append(image);
  }

  projectList.append(card);
}

const contactLinks = document.querySelector('#contact-links');
const svgNamespace = 'http://www.w3.org/2000/svg';

for (const contact of contacts.filter(({ url }) => url.trim())) {
  const link = document.createElement('a');
  link.className = 'button secondary';
  link.href = contact.url;
  const glass = document.createElement('span');
  glass.className = 'glass-mount';
  glass.dataset.glassHost = '';
  glass.dataset.glassKind = 'control';
  glass.setAttribute('aria-hidden', 'true');
  const icon = document.createElementNS(svgNamespace, 'svg');
  const path = document.createElementNS(svgNamespace, 'path');
  icon.setAttribute('aria-hidden', 'true');
  icon.setAttribute('viewBox', '0 0 24 24');
  path.setAttribute('d', contact.icon);
  icon.append(path);
  link.append(glass, icon, contact.label);
  contactLinks.append(link);
}

if (contactLinks.childElementCount) {
  contactLinks.hidden = false;
  document.querySelector('#contact-status').hidden = true;
}

const nav = document.querySelector('.header nav');
const indicator = nav.querySelector('.nav-indicator');
const navLinks = [...nav.querySelectorAll('a')];
const sections = navLinks.map(link => document.querySelector(link.hash));
const header = document.querySelector('.header');
let activeLink = nav.querySelector('[aria-current]');
let sectionThreshold = 0;
let gesture;
let indicatorFrame = 0;
let suppressPointerClick = false;
let destination;
let destinationTimer;

function updateIndicator() {
  if (!activeLink || gesture?.dragging) return;
  nav.style.setProperty('--nav-x', `${activeLink.offsetLeft}px`);
  nav.style.setProperty('--nav-width', `${activeLink.offsetWidth}px`);
  nav.dataset.indicatorReady = '';
}

function selectLink(link) {
  if (link === activeLink) return;
  activeLink?.removeAttribute('aria-current');
  activeLink = link;
  activeLink.setAttribute('aria-current', 'location');
  updateIndicator();
}

function updateNavigation() {
  header.classList.toggle('is-scrolled', window.scrollY > 12);
  if (gesture?.dragging) return;
  const distanceToEnd = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
  const current = window.scrollY > 0 && distanceToEnd < 2
    ? sections.at(-1)
    : sections.findLast(section => section.getBoundingClientRect().top <= sectionThreshold) ?? sections[0];
  const nextLink = navLinks[sections.indexOf(current)];
  if (destination && destination !== nextLink) return;
  destination = null;
  selectLink(nextLink);
}

function paintDraggedIndicator(time) {
  indicatorFrame = 0;
  if (!gesture?.dragging) return;
  nav.style.setProperty('--nav-x', `${gesture.position}px`);
  if (time - gesture.lastMeasure >= 65 && indicator.hasAttribute('data-glass-ready')) {
    gesture.lastMeasure = time;
    indicator.dispatchEvent(new Event('glass-measure'));
  }
}

nav.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || gesture) return;
  suppressPointerClick = false;
  if (event.target.closest('a') !== activeLink) return;

  const bounds = indicator.getBoundingClientRect();
  const start = bounds.left - nav.getBoundingClientRect().left;
  gesture = {
    id: event.pointerId, x: event.clientX, y: event.clientY, start,
    position: start, width: bounds.width, dragging: false, lastMeasure: -Infinity,
    slots: navLinks.map(link => ({
      link, center: link.offsetLeft + link.offsetWidth / 2,
    })),
  };
});

function moveIndicator(event) {
  if (event.pointerId !== gesture?.id) return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  if (!gesture.dragging) {
    if (Math.abs(dy) >= 7 && Math.abs(dy) > Math.abs(dx)) {
      gesture = null;
      return;
    }
    if (Math.abs(dx) < 7 || Math.abs(dx) <= Math.abs(dy)) return;
    gesture.dragging = true;
    suppressPointerClick = true;
    nav.setPointerCapture(event.pointerId);
    nav.dataset.indicatorDragging = '';
    nav.style.setProperty('--nav-width', `${gesture.width}px`);
  }
  const half = gesture.width / 2;
  const center = Math.max(gesture.slots[0].center, Math.min(gesture.slots.at(-1).center, gesture.start + dx + half));
  gesture.position = center - half;
  if (!indicatorFrame) indicatorFrame = requestAnimationFrame(paintDraggedIndicator);
}

function finishIndicator(event, canceled = false) {
  if (event.pointerId !== gesture?.id) return;
  const completed = gesture;
  gesture = null;
  if (!completed.dragging) return;

  cancelAnimationFrame(indicatorFrame);
  indicatorFrame = 0;
  delete nav.dataset.indicatorDragging;
  if (nav.hasPointerCapture(event.pointerId)) nav.releasePointerCapture(event.pointerId);

  if (!canceled) {
    const dx = event.clientX - completed.x;
    const center = completed.start + dx + completed.width / 2;
    const closest = completed.slots.reduce((best, slot) =>
      Math.abs(slot.center - center) < Math.abs(best.center - center) ? slot : best);
    if (closest.link !== activeLink) {
      destination = closest.link;
      clearTimeout(destinationTimer);
      destinationTimer = setTimeout(() => {
        destination = null;
        updateNavigation();
      }, 1100);
      selectLink(destination);
      destination.click();
    }
  }
  updateNavigation();
  updateIndicator();
}

window.addEventListener('pointermove', moveIndicator, { passive: true });
window.addEventListener('pointerup', event => finishIndicator(event));
window.addEventListener('pointercancel', event => finishIndicator(event, true));
nav.addEventListener('lostpointercapture', event => {
  if (event.target === nav) finishIndicator(event, true);
});
nav.addEventListener('click', event => {
  if (suppressPointerClick && event.detail !== 0) {
    event.preventDefault();
    event.stopPropagation();
    suppressPointerClick = false;
  } else if (event.isTrusted) {
    destination = null;
  }
}, { capture: true });

let scrollFrame;
window.addEventListener('scroll', () => {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = requestAnimationFrame(updateNavigation);
}, { passive: true });
function updateNavLayout() {
  sectionThreshold = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 2;
  updateNavigation();
  updateIndicator();
}

initDraggableHeader();
header.addEventListener('headergeometrychange', updateNavLayout);
new ResizeObserver(updateNavLayout).observe(nav);
updateNavLayout();

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('enter');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll('.intro, .service-grid, .project-card, .about, .contact > div').forEach(element => reveal.observe(element));
}

const scene = document.querySelector('.glass-scene');
if ('IntersectionObserver' in window && scene) {
  let visible = false;
  let pointerFrame = 0;
  let point;

  function resetLight() {
    cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    scene.style.removeProperty('--scene-x');
    scene.style.removeProperty('--scene-y');
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    scene.toggleAttribute('data-in-view', visible);
    if (!visible) resetLight();
  }).observe(scene);

  scene.addEventListener('pointermove', event => {
    if (!visible || reducedMotion.matches || !finePointer.matches || event.pointerType !== 'mouse') return;
    point = { x: event.clientX, y: event.clientY };
    if (pointerFrame) return;
    pointerFrame = requestAnimationFrame(() => {
      pointerFrame = 0;
      const bounds = scene.getBoundingClientRect();
      const offset = (coordinate, start, size) => Math.max(-1, Math.min(1, (coordinate - start) / size * 2 - 1));
      scene.style.setProperty('--scene-x', `${offset(point.x, bounds.left, bounds.width) * 13}px`);
      scene.style.setProperty('--scene-y', `${offset(point.y, bounds.top, bounds.height) * 10}px`);
    });
  }, { passive: true });
  scene.addEventListener('pointerleave', resetLight);
  reducedMotion.addEventListener('change', resetLight);
}

// Load the optical layer after the static UI can render and accept input.
function enhanceGlass() {
  import('./assets/glass.js').catch(() => {
    // The page's native controls and CSS surfaces already work on their own.
  });
}

function scheduleGlass() {
  if ('requestIdleCallback' in window) window.requestIdleCallback(enhanceGlass, { timeout: 700 });
  else window.setTimeout(enhanceGlass, 200);
}

if (!reducedMotion.matches) {
  if (window.PerformanceObserver?.supportedEntryTypes?.includes('paint')) {
    const paintObserver = new PerformanceObserver((entries, observer) => {
      if (!entries.getEntriesByName('first-contentful-paint').length) return;
      observer.disconnect();
      scheduleGlass();
    });
    paintObserver.observe({ type: 'paint', buffered: true });
  } else {
    requestAnimationFrame(() => requestAnimationFrame(scheduleGlass));
  }
}
