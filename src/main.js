import './style.css';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { animate } from 'animejs';
import { content } from './content.js';
import { createCityMap } from './citymap.svg.js';
import { createPassport } from './passport.js';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const params = new URLSearchParams(location.search);
const root = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const forceNoWebGL = params.has('nowebgl');
const { districts } = content;
const byId = new Map(districts.map((d, i) => [d.id, { ...d, index: i }]));

root.classList.add('js');
root.classList.toggle('reduced-motion', reducedMotion);

const css = getComputedStyle(root);
const palette = Object.fromEntries(
  ['ink', 'night', 'grape', 'flamingo', 'sunset', 'mango', 'lagoon', 'sky', 'cream', 'maroon'].map((k) => [k, css.getPropertyValue(`--${k}`).trim()]),
);

// Smooth scroll driven by the GSAP ticker
let lenis = null;
if (!reducedMotion) {
  lenis = new Lenis({ autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  const hash = a?.getAttribute('href');
  if (!hash || hash.length < 2) return;
  const target = document.querySelector(hash);
  if (!target) return;
  e.preventDefault();
  if (lenis) lenis.scrollTo(target, { duration: 1.4 });
  else target.scrollIntoView();
  history.pushState(null, '', hash);
  if (hash === '#top' || hash === '#main') return;
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
});

// Passport
const passport = createPassport({
  el: $('#passport'),
  toastEl: $('#toast'),
  districts,
  text: content.passport,
  colors: [palette.flamingo, palette.mango, palette.lagoon, palette.sky, palette.sunset, palette.cream],
  reducedMotion,
});

// Mission card
const cityEl = $('#city');
const card = $('#mission');
let cardFor = null;
function showCard(id) {
  const d = byId.get(id);
  if (cardFor === id && !card.hidden) return;
  cardFor = id;
  card.dataset.color = d.color;
  $('.mission__eyebrow', card).textContent = `MISSION ${d.index + 1} / ${districts.length}`;
  $('.mission__title', card).textContent = d.name;
  $('.mission__text', card).textContent = d.mission;
  const enter = $('.mission__enter', card);
  enter.href = d.href;
  enter.setAttribute('aria-label', `Enter ${d.name}`);
  card.hidden = false;
  cityEl.classList.add('has-mission');
  if (!reducedMotion) animate(card, { opacity: [0, 1], y: [24, 0], rotate: [-5, -1.5], duration: 520, ease: 'outBack(1.8)' });
}
function hideCard() {
  card.hidden = true;
  cardFor = null;
  cityEl.classList.remove('has-mission');
}

// City stage: SVG map first, upgraded to 3D when possible
const mount = $('#city-canvas');
const labelsEl = $('#city-labels');
let scene = null;
let selected = null;
let tourId = null;
let hoverTimer = 0;
let cityVisible = true;

function engage(id) {
  clearTimeout(hoverTimer);
  if (cardFor !== id) scene.bounce(id);
  scene.highlight(id);
  scene.focus(id);
  showCard(id);
}
function release() {
  clearTimeout(hoverTimer);
  hoverTimer = setTimeout(() => {
    if (selected) return engage(selected);
    hideCard();
    scene.highlight(tourId);
    scene.focus(tourId);
  }, 280);
}
const onHover = (id) => (id ? engage(id) : release());
function onSelect(id) {
  selected = id;
  engage(id);
  passport.stamp(id);
}
function closeMission() {
  selected = null;
  hideCard();
  scene.highlight(tourId);
  scene.focus(tourId);
}
$('.mission__close', card).addEventListener('click', closeMission);
document.addEventListener('keydown', (e) => e.key === 'Escape' && !card.hidden && closeMission());

$$('.dock a[data-district]').forEach((a) => {
  const id = a.dataset.district;
  a.addEventListener('focus', () => engage(id));
  a.addEventListener('blur', release);
  a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && engage(id));
  a.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && release());
});

const mapOptions = { mount, districts, reducedMotion, onHover, onSelect };
function useScene(next) {
  const prev = scene;
  scene = next;
  root.dataset.city = next.kind;
  next.setPaused(!cityVisible);
  next.highlight(selected ?? tourId);
  next.focus(selected ?? tourId);
  if (prev) setTimeout(() => prev.destroy(), next.kind === '3d' ? 700 : 0);
}
useScene(createCityMap(mapOptions));

new IntersectionObserver(([entry]) => {
  cityVisible = entry.isIntersecting;
  scene.setPaused(!cityVisible);
}).observe(cityEl);

async function upgradeTo3D() {
  try {
    const { createCity3D } = await import('./city3d.js');
    const city = await createCity3D({
      mount,
      labelsEl,
      districts,
      palette,
      onHover,
      onSelect,
      onFail: (err) => {
        console.warn('3D city stopped, showing the map instead.', err);
        useScene(createCityMap(mapOptions));
      },
    });
    useScene(city);
  } catch (err) {
    console.warn('3D city unavailable, showing the map instead.', err);
  }
  return scene;
}

const afterFirstPaint = () =>
  new Promise((resolve) => {
    const go = () => requestAnimationFrame(() => (window.requestIdleCallback ? requestIdleCallback(resolve, { timeout: 1200 }) : setTimeout(resolve, 200)));
    document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });
  });

const cityReady = reducedMotion || forceNoWebGL ? Promise.resolve(scene) : afterFirstPaint().then(upgradeTo3D);

// Pinned district tour (stacked list on short screens and for reduced motion)
const tourCards = $$('.tour__card');
function setTourStep(step) {
  const id = step > 0 ? districts[step - 1].id : null;
  tourCards.forEach((c, i) => c.classList.toggle('is-current', i === step));
  if (id === tourId) return;
  tourId = id;
  if (selected || !card.hidden) {
    selected = null;
    hideCard();
  }
  if (id) scene.bounce(id);
  scene.highlight(id);
  scene.focus(id);
}

const mm = gsap.matchMedia();
mm.add({ canPin: '(min-height: 600px) and (prefers-reduced-motion: no-preference)' }, (ctx) => {
  if (!ctx.conditions.canPin) return;
  root.classList.add('tour-pinned');
  const steps = districts.length;
  setTourStep(0);
  ScrollTrigger.create({
    trigger: cityEl,
    start: 'top top',
    end: () => `+=${innerHeight * steps * 0.75}`,
    pin: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => setTourStep(Math.min(steps, Math.floor(self.progress * (steps + 0.999)))),
  });
  return () => {
    root.classList.remove('tour-pinned');
    tourCards.forEach((c) => c.classList.remove('is-current'));
  };
});

// Passport stamps when a district's section is reached
const sectionObserver = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && passport.stamp(e.target.dataset.districtSection)),
  { rootMargin: '0px 0px -45% 0px', threshold: 0.01 },
);
$$('[data-district-section]').forEach((s) => sectionObserver.observe(s));

// Tool cartridge images: hide when the share image is missing
$$('img[data-hide-on-error]').forEach((img) => {
  const hide = () => (img.hidden = true);
  img.addEventListener('error', hide);
  if (img.complete && img.naturalWidth === 0 && img.currentSrc) hide();
});

// "7 TOOLS UNLOCKED" counter
const counter = $('#tools-count');
if (!reducedMotion) {
  const total = Number(counter.dataset.total);
  counter.textContent = '0';
  ScrollTrigger.create({
    trigger: '.carts',
    start: 'top 85%',
    once: true,
    onEnter: () => {
      const n = { v: 0 };
      animate(n, { v: total, duration: 1400, ease: 'outExpo', onUpdate: () => (counter.textContent = String(Math.round(n.v))) });
      animate(counter, { scale: [{ to: 1.4, duration: 200 }, { to: 1, duration: 900, ease: 'outElastic(1, .4)' }], delay: 1100 });
    },
  });
}

// Player profile counters
$$('.stat__num[data-count]').forEach((el) => {
  if (reducedMotion) return;
  const total = Number(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  el.textContent = '0' + suffix;
  ScrollTrigger.create({
    trigger: el,
    start: 'top 90%',
    once: true,
    onEnter: () => {
      const n = { v: 0 };
      animate(n, { v: total, duration: 1400, ease: 'outExpo', onUpdate: () => (el.textContent = Math.round(n.v) + suffix) });
    },
  });
});

// Arcade keys squash on press and spring back
if (!reducedMotion) {
  document.addEventListener('pointerdown', (e) => {
    const key = e.target.closest('.key');
    if (!key) return;
    animate(key, { scaleX: 1.07, scaleY: 0.86, duration: 90, ease: 'outQuad' });
    const up = () => {
      animate(key, { scaleX: 1, scaleY: 1, duration: 650, ease: 'outElastic(1, .35)' });
      key.removeEventListener('pointerup', up);
      key.removeEventListener('pointerleave', up);
      key.removeEventListener('pointercancel', up);
    };
    key.addEventListener('pointerup', up);
    key.addEventListener('pointerleave', up);
    key.addEventListener('pointercancel', up);
  });
}

// Sticker pop-ins and parallax clouds
if (!reducedMotion) {
  const tiltOf = (el) => parseFloat(el.style.getPropertyValue('--tilt')) || 0;
  const pop = (els) =>
    gsap.fromTo(
      els,
      { opacity: 0, y: 46, scale: 0.86, rotation: (i, el) => tiltOf(el) - 7 },
      { opacity: 1, y: 0, scale: 1, rotation: (i, el) => tiltOf(el), duration: 0.7, ease: 'back.out(1.8)', stagger: 0.09, clearProps: 'transform,opacity' },
    );
  pop($$('.hero [data-pop]'));
  const later = $$('[data-pop]').filter((el) => !el.closest('.hero'));
  gsap.set(later, { opacity: 0 });
  ScrollTrigger.batch(later, { start: 'top 90%', once: true, onEnter: pop });

  $$('.cloud[data-speed]').forEach((c) =>
    gsap.to(c, {
      yPercent: Number(c.dataset.speed) * 160,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    }),
  );
}

addEventListener('load', () => ScrollTrigger.refresh());

if (params.has('selftest')) {
  import('./selftest.js').then(({ runSelftest }) => runSelftest({ content, createCityMap, cityReady, forceNoWebGL }));
}
