// Passport: collects a stamp for each district visited. Memory only, resets on reload.
import { animate, stagger } from 'animejs';

export function createPassport({ el, toastEl, districts, text, colors, reducedMotion }) {
  const visited = new Set();
  const toggle = el.querySelector('.passport__toggle');
  const panel = el.querySelector('.passport__panel');
  const count = el.querySelector('#passport-count');
  const done = el.querySelector('.passport__done');
  const names = new Map(districts.map((d) => [d.id, d.name]));
  let toastTimer;

  const setOpen = (open) => {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setOpen(panel.hidden));

  function toast(message, ms = 1800) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    if (!reducedMotion) animate(toastEl, { scale: [0.6, 1], opacity: [0, 1], duration: 500, ease: 'outBack(2)' });
    toastTimer = setTimeout(() => (toastEl.hidden = true), ms);
  }

  function confetti() {
    const layer = document.createElement('div');
    layer.className = 'confetti';
    layer.setAttribute('aria-hidden', 'true');
    const pieces = Array.from({ length: reducedMotion ? 24 : 90 }, (_, i) => {
      const p = document.createElement('i');
      p.style.background = colors[i % colors.length];
      if (i % 3 === 0) p.style.borderRadius = '50%';
      layer.appendChild(p);
      return p;
    });
    document.body.appendChild(layer);
    const r = toggle.getBoundingClientRect();
    const ox = r.left + r.width / 2;
    const oy = r.top + r.height / 2;
    pieces.forEach((p) => {
      p.style.left = `${ox}px`;
      p.style.top = `${oy}px`;
    });
    if (reducedMotion) {
      pieces.forEach((p) => {
        p.style.transform = `translate(${(Math.random() - 0.5) * 300}px, ${-Math.random() * 300}px)`;
      });
      setTimeout(() => layer.remove(), 1600);
      return;
    }
    animate(pieces, {
      x: () => (Math.random() - 0.5) * Math.min(innerWidth, 900),
      y: [{ to: () => -200 - Math.random() * 380, duration: 700, ease: 'outCubic' }, { to: () => 120 + Math.random() * 300, duration: 1300, ease: 'inQuad' }],
      rotate: () => (Math.random() - 0.5) * 900,
      opacity: [{ to: 1, duration: 1500 }, { to: 0, duration: 500 }],
      delay: stagger(6),
      onComplete: () => layer.remove(),
    });
  }

  function stamp(id) {
    if (!names.has(id) || visited.has(id)) return false;
    visited.add(id);
    const slot = el.querySelector(`.pstamp[data-district="${id}"]`);
    slot.classList.add('is-stamped');
    count.textContent = String(visited.size);
    if (!reducedMotion) {
      animate(slot, { scale: [2.2, 1], rotate: [-25, -6], opacity: [0, 1], duration: 650, ease: 'outBack(2.5)' });
      animate(toggle, { scale: [{ to: 1.18, duration: 120 }, { to: 1, duration: 600, ease: 'outElastic(1, .4)' }] });
    }
    if (visited.size === districts.length) {
      done.hidden = false;
      el.classList.add('is-complete');
      setOpen(true);
      toast(text.done, 3200);
      confetti();
    } else {
      toast(`${names.get(id)} ${text.stamped}`);
    }
    return true;
  }

  return { stamp, visited };
}
