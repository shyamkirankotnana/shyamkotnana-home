// ?selftest=1 checks the page wiring and prints "SELFTEST PASS n/n".
import { contactLinks } from './sections.js';

function findMissing(value, path, out) {
  if (value === undefined || value === null) out.push(path);
  else if (Array.isArray(value)) value.forEach((v, i) => findMissing(v, `${path}[${i}]`, out));
  else if (typeof value === 'object') Object.entries(value).forEach(([k, v]) => findMissing(v, `${path}.${k}`, out));
  return out;
}

export async function runSelftest({ content, createCityMap, cityReady, forceNoWebGL }) {
  const results = [];
  const check = (name, ok, detail = '') => results.push({ name, ok: !!ok, detail });

  content.districts.forEach((d) => {
    const link = document.querySelector(`.dock a[data-district="${d.id}"]`);
    const href = link?.getAttribute('href');
    const target = href?.startsWith('#') ? document.querySelector(href) : true;
    check(`District link: ${d.name}`, link && href === d.href && target, href ?? 'missing');
  });

  const carts = [...document.querySelectorAll('#arcade a.cart')];
  content.arcade.tools.forEach((t) => {
    const a = carts.find((c) => c.dataset.tool === t.slug);
    const href = a?.getAttribute('href');
    check(`Tool link: ${t.title}`, href === `/tools/${t.slug}/` && /^\/tools\/[a-z0-9-]+\/$/.test(href), href ?? 'missing');
  });
  check('Tool count is 7', carts.length === 7 && content.arcade.tools.length === 7, String(carts.length));

  const missing = findMissing(content, 'content', []);
  check('content.js has no undefined fields', missing.length === 0, missing.join(', '));
  check('Page text has no "undefined"', !document.body.textContent.includes('undefined'));

  const shown = new Set(contactLinks(content.contact).map((l) => l.key));
  const contactOk = ['github', 'digitalVeda', 'email', 'linkedin', 'instagram', 'whatsapp'].every(
    (k) => !!document.querySelector(`[data-contact="${k}"]`) === shown.has(k),
  );
  check('Empty contact fields are hidden', contactOk);

  const ld = document.querySelector('script[type="application/ld+json"]');
  let ldOk = false;
  try {
    const types = JSON.parse(ld.textContent)['@graph'].map((n) => n['@type']);
    ldOk = types.includes('Person') && types.includes('WebSite');
  } catch {}
  check('SEO tags and JSON-LD', ldOk && document.querySelector('link[rel="canonical"]')?.href === content.seo.url && document.querySelector('meta[property="og:image"]'));

  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;left:-10000px;top:0;width:800px;height:560px;';
  document.body.appendChild(probe);
  const map = createCityMap({ mount: probe, districts: content.districts, reducedMotion: true });
  const groups = [...probe.querySelectorAll('svg.citymap .cm-district')].map((g) => g.dataset.district);
  check('Fallback map renders 5 districts', content.districts.every((d) => groups.includes(d.id)) && groups.length === 5, groups.join(','));
  map.destroy();
  probe.remove();

  const stage = await cityReady;
  if (forceNoWebGL) {
    const svg = document.querySelector('#city-canvas svg.citymap');
    check('?nowebgl=1 shows the SVG map', stage.kind === 'svg' && svg && !document.querySelector('#city-canvas canvas'));
    svg?.querySelector('.cm-district[data-district="lab"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    const card = document.getElementById('mission');
    const title = card.querySelector('.mission__title').textContent;
    check('Fallback map opens mission cards', !card.hidden && title === 'THE LAB', title);
  } else {
    check(`City stage ready (${stage.kind})`, stage.kind === '3d' || stage.kind === 'svg');
    if (stage.kind === '3d') check('3D scene under 60k triangles', stage.triangles < 60000, String(Math.round(stage.triangles)));
  }

  const levels = document.querySelectorAll('#about .level');
  check('Level history has 5 entries', levels.length === 5 && content.about.history.length === 5, String(levels.length));
  check('Player profile has 3 counters', document.querySelectorAll('#about .stat__num[data-count]').length === 3);
  check('Badges render', document.querySelectorAll('#about .badge').length === content.about.badges.length + content.about.education.length);
  check('What I do has 4 cards', document.querySelectorAll('#work .card').length === 4);
  const passed = results.filter((r) => r.ok).length;
  const summary = `SELFTEST ${passed === results.length ? 'PASS' : 'FAIL'} ${passed}/${results.length}`;
  let out = document.getElementById('selftest');
  if (!out) {
    out = document.createElement('div');
    out.id = 'selftest';
    document.body.appendChild(out);
  }
  out.className = passed === results.length ? 'is-pass' : 'is-fail';
  out.innerHTML = `<strong></strong><ul></ul>`;
  out.querySelector('strong').textContent = summary;
  results
    .filter((r) => !r.ok)
    .forEach((r) => {
      const li = document.createElement('li');
      li.textContent = `${r.name}${r.detail ? ` (${r.detail})` : ''}`;
      out.querySelector('ul').appendChild(li);
    });
  console.table(results);
  console.log(summary);
  return { summary, results };
}
