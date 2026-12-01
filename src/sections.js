// Turns src/content.js into HTML. Runs at build time (vite.config.js), so pages ship with real text.

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const isExternal = (href) => /^https?:\/\//.test(href);
const ext = (href) => (isExternal(href) ? ' target="_blank" rel="noopener"' : '');
const tilt = (i) => [-3, 2, -1.5, 3, -2.5, 1.5, -4, 2.5][i % 8];

export function contactLinks(c) {
  const list = [
    { key: 'github', label: 'GitHub', href: c.github },
    { key: 'digitalVeda', label: 'Digital Veda', href: c.digitalVeda },
    { key: 'email', label: 'Email', href: c.email && `mailto:${c.email}` },
    { key: 'linkedin', label: 'LinkedIn', href: c.linkedin },
    { key: 'instagram', label: 'Instagram', href: c.instagram },
    { key: 'whatsapp', label: 'WhatsApp', href: c.whatsapp && `https://wa.me/${String(c.whatsapp).replace(/\D/g, '')}` },
  ];
  return list.filter((l) => typeof l.href === 'string' && l.href.trim() !== '');
}

export function renderHead({ seo, contact }) {
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': seo.url + '#person',
        name: seo.name,
        url: seo.url,
        image: seo.image,
        jobTitle: 'Founding Partner, Digitalveda Marketing Concepts',
        worksFor: { '@type': 'Organization', name: 'Digitalveda Marketing Concepts', url: contact.digitalVeda },
        alumniOf: [
          { '@type': 'CollegeOrUniversity', name: 'Andhra University' },
          { '@type': 'CollegeOrUniversity', name: 'Vinayaka Mission\u2019s Research Foundation' },
        ],
        knowsAbout: ['SEO', 'Local SEO', 'Digital marketing training', 'Market research technology', 'AI video'],
        homeLocation: { '@type': 'Place', name: 'Mumbai, India' },
        sameAs: [contact.github, contact.digitalVeda, contact.linkedin, contact.instagram].filter(Boolean),
      },
      {
        '@type': 'WebSite',
        '@id': seo.url + '#website',
        name: seo.siteName,
        url: seo.url,
        author: { '@id': seo.url + '#person' },
      },
    ],
  };
  return `<title>${esc(seo.title)}</title>
    <meta name="description" content="${esc(seo.description)}" />
    <link rel="canonical" href="${esc(seo.url)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${esc(seo.siteName)}" />
    <meta property="og:title" content="${esc(seo.title)}" />
    <meta property="og:description" content="${esc(seo.description)}" />
    <meta property="og:url" content="${esc(seo.url)}" />
    <meta property="og:image" content="${esc(seo.image)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(seo.title)}" />
    <meta name="twitter:description" content="${esc(seo.description)}" />
    <meta name="twitter:image" content="${esc(seo.image)}" />
    <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
}

const cloud = (cls, speed) =>
  `<svg class="cloud ${cls}" data-speed="${speed}" viewBox="0 0 200 80" aria-hidden="true"><path d="M20 66c-12 0-16-14-6-19 0-14 16-20 26-12 6-16 30-20 40-6 10-12 34-8 36 8 14-4 26 6 22 18 10 2 10 11 0 11z" /></svg>`;

function renderHero(h) {
  return `<header class="hero" id="top">
  <div class="hero__clouds" aria-hidden="true">${cloud('cloud--a', -0.25)}${cloud('cloud--b', -0.5)}${cloud('cloud--c', -0.15)}</div>
  <div class="hero__inner wrap">
    <a class="logo sticker" href="#top" style="--tilt:-3deg" data-pop>${esc(h.logo)}</a>
    <p class="kicker" data-pop>${esc(h.kicker)}</p>
    <h1 class="headline" data-pop>${esc(h.headline)}</h1>
    <p class="lede" data-pop>${esc(h.line)}</p>
    <div class="hero__cta" data-pop>
      <a class="key key--mango" href="${esc(h.primary.href)}">${esc(h.primary.label)}</a>
      <a class="key key--cream" href="${esc(h.secondary.href)}">${esc(h.secondary.label)}</a>
    </div>
  </div>
</header>`;
}

function renderCity({ districts, tour, hero }) {
  const dock = districts
    .map(
      (d, i) => `<li><a class="dock__btn key key--${d.color}" href="${esc(d.href)}" data-district="${d.id}"><span class="dock__num">${i + 1}</span><span>${esc(d.name)}</span></a></li>`,
    )
    .join('');
  const cards = districts
    .map(
      (d, i) => `<li class="tour__card" data-district="${d.id}" data-color="${d.color}">
        <p class="tour__step">DISTRICT ${i + 1} / ${districts.length}</p>
        <h3 class="tour__name">${esc(d.name)}</h3>
        <p>${esc(d.mission)}</p>
        <a class="key key--${d.color} key--small" href="${esc(d.href)}">${esc(tour.enter)}</a>
      </li>`,
    )
    .join('');
  return `<section class="city" id="city" aria-label="Map of Shyam's City">
  <div class="city__stage" id="stage">
    <div class="city__canvas" id="city-canvas"></div>
    <div class="city__labels" id="city-labels" aria-hidden="true"></div>
    <p class="city__hint sticker">${esc(hero.mapHint)}</p>
    <div class="mission" id="mission" hidden aria-live="polite">
      <p class="mission__eyebrow">NEW MISSION</p>
      <h2 class="mission__title"></h2>
      <p class="mission__text"></p>
      <a class="key key--mango mission__enter" href="#">${esc(tour.enter)}</a>
      <button class="mission__close" type="button" aria-label="Close mission card">\u00d7</button>
    </div>
    <nav class="dock" aria-label="City districts"><ul>${dock}</ul></nav>
  </div>
  <div class="tour" id="tour">
    <p class="tour__title">${esc(tour.title)}</p>
    <ol class="tour__list">
      <li class="tour__card tour__card--intro" data-district="intro"><h3 class="tour__name">${esc(tour.title)}</h3><p>${esc(tour.intro)}</p></li>
      ${cards}
    </ol>
  </div>
</section>`;
}

function renderAbout(a) {
  return `<section class="section section--paper section--about" id="about">
  <div class="wrap">
    <h2 class="title" data-pop>${esc(a.title)}</h2>
    <p class="section__intro" data-pop>${esc(a.line)}</p>
    <ul class="stats">
      ${a.stats
        .map(
          (s, i) => `<li class="stat" style="--tilt:${tilt(i)}deg" data-pop>
        <span class="stat__num" data-count="${Number(s.value)}" data-suffix="${esc(s.suffix)}">${Number(s.value)}${esc(s.suffix)}</span>
        <span class="stat__label">${esc(s.label)}</span>
      </li>`,
        )
        .join('')}
    </ul>
    <h3 class="subtitle" data-pop>${esc(a.historyTitle)}</h3>
    <ol class="levels">
      ${a.history
        .map(
          (h, i) => `<li class="level${i === 0 ? ' level--now' : ''}" data-pop>
        <span class="level__tag">LVL ${a.history.length - i}</span>
        <strong class="level__org">${esc(h.org)}</strong>
        <span class="level__role">${esc(h.role)}</span>
        <span class="level__when">${esc(h.when)}</span>
      </li>`,
        )
        .join('')}
    </ol>
    <h3 class="subtitle" data-pop>${esc(a.badgesTitle)}</h3>
    <ul class="badges">
      ${a.badges.map((b, i) => `<li class="badge" style="--tilt:${tilt(i + 2)}deg" data-pop>${esc(b)}</li>`).join('')}
      ${a.education
        .map(
          (e, i) => `<li class="badge badge--edu" style="--tilt:${tilt(i + 5)}deg" data-pop><strong>${esc(e.title)}</strong><span>${esc(e.place)} \u00b7 ${esc(e.years)}</span></li>`,
        )
        .join('')}
    </ul>
  </div>
</section>`;
}

function renderWork(w) {
  return `<section class="section section--paper" id="work" data-district-section="work">
  <div class="wrap">
    <h2 class="title" data-pop>${esc(w.title)}</h2>
    <p class="section__intro" data-pop>${esc(w.intro)}</p>
    <div class="grid ${w.cards.length === 4 ? 'grid--2 grid--4' : 'grid--3'}">
      ${w.cards
        .map(
          (c, i) => `<article class="card card--${['sky', 'flamingo', 'lagoon', 'mango'][i % 4]}" style="--tilt:${tilt(i)}deg" data-pop>
        <span class="card__num">0${i + 1}</span>
        <h3>${esc(c.title)}</h3>
        <p>${esc(c.text)}</p>
      </article>`,
        )
        .join('')}
    </div>
  </div>
</section>`;
}

function renderCases(c) {
  return `<section class="section section--dusk" id="cases">
  <div class="wrap">
    <h2 class="title title--light" data-pop>${esc(c.title)}</h2>
    <p class="section__intro section__intro--light" data-pop>${esc(c.intro)}</p>
    <div class="grid grid--2">
      ${c.items
        .map(
          (it, i) => `<article class="case" data-pop>
        <p class="case__id">FILE #${String(i + 1).padStart(3, '0')} \u00b7 ${esc(it.place)}</p>
        <h3>${esc(it.title)}</h3>
        <p>${esc(it.text)}</p>
        ${it.link ? `<a class="case__link" href="${esc(it.link)}"${ext(it.link)}>${esc(it.linkLabel)} \u2197</a>` : ''}
        <span class="stamp ${it.status === 'COMPLETED' ? 'stamp--done' : 'stamp--wip'}" style="--tilt:${tilt(i + 3) * 2}deg">${esc(it.status)}</span>
      </article>`,
        )
        .join('')}
    </div>
  </div>
</section>`;
}

function renderLab(l) {
  return `<section class="section section--lab" id="lab" data-district-section="lab">
  <div class="wrap lab">
    <div class="lab__art" aria-hidden="true">
      <svg viewBox="0 0 220 180"><path class="lab__dish" d="M150 34a28 28 0 0 1 40 30z"/><path class="lab__mast" d="M168 50l-12 26"/><path class="lab__dome" d="M30 140a80 80 0 0 1 160 0z"/><path class="lab__band" d="M22 140h176v18H22z"/><circle class="lab__window" cx="110" cy="104" r="16"/></svg>
    </div>
    <div class="lab__body">
      <h2 class="title title--light" data-pop>${esc(l.title)}</h2>
      <article class="card card--cream lab__card" data-pop>
        <span class="stamp stamp--lab" style="--tilt:-6deg">${esc(l.status)}</span>
        <h3 class="lab__name">${esc(l.name)}</h3>
        <p>${esc(l.text)}</p>
        <ul class="chips">${l.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        <a class="key key--lagoon" href="${esc(l.link)}"${ext(l.link)}>${esc(l.linkLabel)}</a>
      </article>
    </div>
  </div>
</section>`;
}

function renderArcade(a) {
  const carts = a.tools
    .map(
      (t, i) => `<li data-pop><a class="cart" href="/tools/${esc(t.slug)}/" data-tool="${esc(t.slug)}" style="--tilt:${tilt(i) / 2}deg">
        <span class="cart__screen"><span class="cart__fallback" aria-hidden="true">${esc(t.title)}</span><img src="/tools/${esc(t.slug)}/og.png" alt="" loading="lazy" width="1200" height="630" data-hide-on-error /></span>
        <span class="cart__title">${esc(t.title)}</span>
        <span class="cart__text">${esc(t.text)}</span>
        <span class="cart__play">PLAY \u25b8</span>
      </a></li>`,
    )
    .join('');
  return `<section class="section section--arcade" id="arcade" data-district-section="tools">
  <div class="wrap">
    <h2 class="title title--neon" data-pop>${esc(a.title)}</h2>
    <p class="section__intro section__intro--light" data-pop>${esc(a.intro)}</p>
    <p class="counter" aria-live="polite"><span class="counter__n" id="tools-count" data-total="${a.tools.length}">${a.tools.length}</span> ${esc(a.unlocked)}</p>
    <ul class="carts">${carts}</ul>
    <p class="center"><a class="key key--flamingo" href="${esc(a.cta.href)}">${esc(a.cta.label)}</a></p>
  </div>
</section>`;
}

function renderStudio(s) {
  return `<section class="section section--studio" id="studio" data-district-section="studio">
  <div class="filmstrip" aria-hidden="true"></div>
  <div class="wrap studio">
    <h2 class="title" data-pop>${esc(s.title)}</h2>
    <div class="studio__body" data-pop>
      <p class="studio__text">${esc(s.text)}</p>
      <ul class="chips chips--ink">${s.formats.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
      <a class="key key--ink" href="${esc(s.cta.href)}"${ext(s.cta.href)}>${esc(s.cta.label)}</a>
    </div>
  </div>
  <div class="filmstrip" aria-hidden="true"></div>
</section>`;
}

function renderContact(c) {
  const links = contactLinks(c);
  return `<section class="section section--pier" id="contact" data-district-section="contact">
  <div class="wrap">
    <h2 class="title" data-pop>${esc(c.title)}</h2>
    <p class="section__intro" data-pop>${esc(c.intro)}</p>
    <ul class="pier">${links
      .map(
        (l, i) => `<li data-pop><a class="key key--${['ink', 'flamingo', 'mango', 'sky', 'sunset', 'lagoon'][i % 6]}" href="${esc(l.href)}"${ext(l.href)} data-contact="${l.key}">${esc(l.label)}</a></li>`,
      )
      .join('')}</ul>
  </div>
  <div class="waves" aria-hidden="true"></div>
</section>`;
}

function renderPassport(p, districts) {
  return `<aside class="passport" id="passport" aria-label="Passport">
  <button class="passport__toggle" type="button" aria-expanded="false" aria-controls="passport-panel">
    <span class="passport__label">${esc(p.title)}</span><span class="passport__score"><span id="passport-count">0</span>/${districts.length}</span>
  </button>
  <div class="passport__panel" id="passport-panel" hidden>
    <p class="passport__hint">${esc(p.hint)}</p>
    <ul class="passport__stamps">${districts
      .map((d) => `<li class="pstamp" data-district="${d.id}" data-color="${d.color}"><span>${esc(d.name)}</span></li>`)
      .join('')}</ul>
    <p class="passport__done" hidden>${esc(p.done)}</p>
  </div>
</aside>`;
}

export function renderBody(c) {
  return `<a class="skip" href="#main">Skip to content</a>
${renderHero(c.hero)}
<main id="main">
${renderCity(c)}
${renderAbout(c.about)}
${renderWork(c.work)}
${renderCases(c.cases)}
${renderLab(c.lab)}
${renderArcade(c.arcade)}
${renderStudio(c.studio)}
${renderContact(c.contact)}
</main>
<footer class="footer">
  <div class="wrap footer__inner">
    <p>${esc(c.footer.text)}</p>
    <ul>${c.footer.links.map((l) => `<li><a href="${esc(l.href)}"${ext(l.href)}>${esc(l.label)}</a></li>`).join('')}</ul>
  </div>
</footer>
${renderPassport(c.passport, c.districts)}
<div class="toast" id="toast" hidden>${esc(c.passport.done)}</div>`;
}
