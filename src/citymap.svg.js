// Hand-drawn SVG map of Shyam's City. Used before 3D loads, without WebGL, and for reduced motion.
import { animate } from 'animejs';

const NS = 'http://www.w3.org/2000/svg';

// Map anchors (bottom centre of each landmark) in a 1000 x 700 view, matching the 3D layout.
export const MAP_ANCHORS = {
  tools: [305, 318],
  work: [590, 300],
  lab: [680, 412],
  studio: [360, 420],
  contact: [700, 560],
};

const art = {
  tools: `
    <path class="f-grape" d="M-62 0v-78h124V0z"/>
    <path class="f-night" d="M-70 -78l10-22h120l10 22z"/>
    <rect class="f-flamingo cm-neon" x="-50" y="-128" width="100" height="30" rx="8"/>
    <text class="cm-sign" x="0" y="-107">ARCADE</text>
    <path class="f-mango" d="M-18 0v-40h36V0z"/>
    <path class="f-sky" d="M-52 -64h24v18h-24zM28 -64h24v18H28z"/>`,
  work: `
    <path class="f-sky" d="M-36 0v-170h72V0z"/>
    <path class="f-night" d="M-26 -170v-14h52v14z"/>
    <path class="s-ink" d="M0 -184v-34"/>
    <circle class="f-flamingo" cx="0" cy="-220" r="6"/>
    <path class="cm-windows" d="M-24 -150h48M-24 -126h48M-24 -102h48M-24 -78h48M-24 -54h48"/>
    <path class="f-mango" d="M-12 0v-28h24V0z"/>`,
  lab: `
    <path class="f-cream" d="M-66 -20a66 66 0 0 1 132 0z"/>
    <path class="f-lagoon" d="M-74 0v-22h148V0z"/>
    <circle class="f-sky" cx="-4" cy="-52" r="12"/>
    <path class="s-ink" d="M30 -74l14-30"/>
    <path class="f-mango cm-dish" d="M26 -118a24 24 0 0 0 36 22z"/>`,
  studio: `
    <path class="f-sunset" d="M-70 0v-66h140V0z"/>
    <path class="f-mango" d="M-58 -40h40v22h-40z"/>
    <path class="f-ink" d="M10 0v-36h40V0z"/>
    <g class="cm-clapper">
      <path class="f-ink" d="M-34 -66v-30h68v30z"/>
      <path class="f-cream" d="M-28 -90h10l-8 18h-10zM-6 -90h10l-8 18H-14zM16 -90h10l-8 18H8z"/>
      <path class="f-cream cm-clap" d="M-36 -100l70-14 3 12-70 14z"/>
    </g>`,
  contact: `
    <path class="f-sunset" d="M-120 -20l40-20h140l-40 20z"/>
    <path class="s-ink" d="M-104 -20v22M-60 -20v26M-4 -20v26M40 -40v18"/>
    <path class="s-ink" d="M10 -40v-30"/>
    <path class="f-flamingo" d="M-6 -70v-24a16 16 0 0 1 32 0v24z"/>
    <path class="f-mango" d="M26 -96v-14h16v8z"/>
    <path class="s-ink" d="M2 -80h16"/>`,
};

const palm = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path class="s-trunk" d="M0 0c-2-18 2-36 8-52"/>
  <path class="f-lagoon" d="M8 -52c-14-10-30-6-38 4 12-4 24-4 38-4zM8 -52c10-14 28-14 36-4-12-2-24 0-36 4zM8 -52c-4-16 6-28 18-30-6 8-12 18-18 30zM8 -52c-16 0-26 12-26 24 6-10 14-18 26-24zM8 -52c14 2 22 14 20 26-4-10-10-18-20-26z"/>
</g>`;

function build(districts) {
  const districtSvg = districts
    .map((d, i) => {
      const [x, y] = MAP_ANCHORS[d.id];
      const tilt = [-4, 3, -2, 4, -3][i % 5];
      const labelY = d.id === 'work' ? -262 : d.id === 'tools' ? -160 : -150;
      const w = d.name.length * 13 + 30;
      return `<g class="cm-district" data-district="${d.id}" data-color="${d.color}" transform="translate(${x} ${y})">
        <ellipse class="cm-shadow" cx="0" cy="4" rx="${d.id === 'contact' ? 110 : 80}" ry="14"/>
        <g class="cm-bob"><g class="cm-art">${art[d.id]}</g></g>
        <g class="cm-label" transform="translate(0 ${labelY}) rotate(${tilt})">
          <rect class="cm-label__shadow" x="${-w / 2 + 5}" y="-17" width="${w}" height="38" rx="12"/>
          <rect class="cm-label__bg f-${d.color}" x="${-w / 2}" y="-22" width="${w}" height="38" rx="12"/>
          <text class="cm-label__text" x="0" y="4">${d.name}</text>
        </g>
      </g>`;
    })
    .join('');

  return `<svg class="citymap" viewBox="0 0 1000 700" role="img" aria-label="Illustrated map of Shyam's City with five districts">
  <defs>
    <linearGradient id="cm-sun" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFC93C"/><stop offset=".6" stop-color="#FF7A1A"/><stop offset="1" stop-color="#FF3D81"/>
    </linearGradient>
    <clipPath id="cm-sun-cut"><path d="M0 0h1000v92H0zM0 100h1000v14H0zM0 122h1000v10H0zM0 140h1000v7H0zM0 156h1000v300H0z"/></clipPath>
    <filter id="cm-rough" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7"/>
      <feDisplacementMap in="SourceGraphic" scale="3.5"/>
    </filter>
  </defs>
  <g class="cm-world">
    <circle cx="500" cy="150" r="140" fill="url(#cm-sun)" clip-path="url(#cm-sun-cut)"/>
    <path class="cm-sea-side" d="M30 400a470 250 0 0 0 940 0v44a470 250 0 0 1-940 0z"/>
    <ellipse class="cm-sea" cx="500" cy="400" rx="470" ry="250"/>
    <ellipse class="cm-shallow" cx="500" cy="390" rx="410" ry="212"/>
    <g class="cm-waves">
      <path d="M90 420q20-10 40 0t40 0M850 480q20-10 40 0t40 0M220 580q20-10 40 0t40 0M740 610q20-10 40 0t40 0M440 628q20-10 40 0t40 0M640 168q20-10 40 0t40 0"/>
    </g>
    <g filter="url(#cm-rough)">
      <g class="cm-bridge">
        <path class="s-ink" d="M846 330v26M912 312v26"/>
        <path class="f-cream" d="M812 344l128-36v14l-128 36z"/>
        <path class="s-ink-thick" d="M876 326v-120"/>
        <path class="f-flamingo" d="M866 206h20v-12h-20z"/>
        <path class="s-cable" d="M876 210l-56 132M876 210l-34 124M876 210l-14 116M876 210l20 104M876 210l40 96M876 210l60 90"/>
      </g>
      <g class="cm-lighthouse" transform="translate(180 290)">
        <ellipse class="f-night" cx="0" cy="6" rx="46" ry="16"/>
        <path class="f-cream" d="M-16 0l6-90h20l6 90z"/>
        <path class="f-flamingo" d="M-14 -24l2-22h24l2 22zM-11 -66l1-16h20l1 16z"/>
        <path class="f-mango cm-beam" d="M0 -100l-90-24v20z"/>
        <path class="f-ink" d="M-12 -90h24v-14h-24z"/>
        <path class="f-mango" d="M-8 -104h16l-8-12z"/>
      </g>
      <path class="cm-sand" d="M120 380c10-90 140-170 340-190 180-14 330 20 410 90 60 50 60 130 0 190-90 80-270 110-430 100-170-10-290-70-320-190z"/>
      <path class="cm-grass" d="M160 372c20-70 130-140 300-152 160-10 290 20 360 80 46 40 46 100-4 150-80 70-240 96-380 86-150-10-260-64-276-164z"/>
      <ellipse class="cm-track" cx="500" cy="380" rx="290" ry="140"/>
      <ellipse class="cm-sleepers" cx="500" cy="380" rx="290" ry="140"/>
      <g class="cm-train">
        <path class="f-mango" d="M-46 -12h28v20h-28zM-14 -12h28v20h-28zM18 -12h22l8 10v10h-30z"/>
        <path class="f-maroon" d="M-46 2h28v6h-28zM-14 2h28v6h-28zM18 2h30v6h-30z"/>
        <animateMotion class="cm-train__motion" dur="18s" repeatCount="indefinite" rotate="auto" path="M210 380a290 140 0 1 0 580 0a290 140 0 1 0-580 0"/>
      </g>
      ${palm(200, 380, 1)}${palm(240, 470, 0.9)}${palm(470, 250, 0.8)}${palm(830, 400, 1)}${palm(520, 520, 0.85)}${palm(800, 300, 0.75)}
      ${districtSvg}
    </g>
  </g>
</svg>`;
}

export function createCityMap({ mount, districts, reducedMotion = false, onHover, onSelect }) {
  const host = document.createElement('div');
  host.className = 'citymap-host';
  host.innerHTML = build(districts);
  const svg = host.firstElementChild;
  const world = svg.querySelector('.cm-world');
  if (reducedMotion) svg.querySelectorAll('animateMotion').forEach((n) => n.remove());
  svg.classList.toggle('is-still', reducedMotion);
  mount.appendChild(host);

  const groups = new Map([...svg.querySelectorAll('.cm-district')].map((g) => [g.dataset.district, g]));

  groups.forEach((g, id) => {
    g.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && onHover?.(id));
    g.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && onHover?.(null));
    g.addEventListener('click', () => onSelect?.(id));
  });

  return {
    kind: 'svg',
    el: svg,
    focus(id) {
      if (!id || !MAP_ANCHORS[id]) {
        world.style.transform = '';
        return;
      }
      const [x, y] = MAP_ANCHORS[id];
      const s = 1.2;
      world.style.transform = `translate(${500 - x * s}px, ${400 - (y - 80) * s}px) scale(${s})`;
    },
    highlight(id) {
      groups.forEach((g, gid) => g.classList.toggle('is-active', gid === id));
    },
    bounce(id) {
      const bob = groups.get(id)?.querySelector('.cm-bob');
      if (!bob || reducedMotion) return;
      animate(bob, {
        scaleY: [{ to: 0.86, duration: 110 }, { to: 1.12, duration: 160 }, { to: 1, duration: 600, ease: 'outElastic(1, .45)' }],
        scaleX: [{ to: 1.1, duration: 110 }, { to: 0.94, duration: 160 }, { to: 1, duration: 600, ease: 'outElastic(1, .45)' }],
      });
    },
    setPaused(paused) {
      paused ? svg.pauseAnimations?.() : svg.unpauseAnimations?.();
    },
    destroy() {
      host.remove();
    },
  };
}
