// Runs ?selftest=1 against dist/ in headless Chromium. Usage: npm run build && npm run selftest
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';

const DIST = new URL('../dist/', import.meta.url).pathname;
const SHOTS = process.env.SHOTS;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  const file = join(DIST, path.endsWith('/') ? path + 'index.html' : path);
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});
await new Promise((r) => server.listen(4179, r));

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? '/usr/bin/chromium',
  headless: true,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

const runs = [
  { name: 'desktop', query: '?selftest=1', viewport: { width: 1440, height: 900 } },
  { name: 'desktop-nowebgl', query: '?selftest=1&nowebgl=1', viewport: { width: 1440, height: 900 } },
  { name: 'phone', query: '?selftest=1', viewport: { width: 360, height: 740, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  { name: 'phone-nowebgl', query: '?selftest=1&nowebgl=1', viewport: { width: 360, height: 740, isMobile: true, hasTouch: true } },
  { name: 'reduced-motion', query: '?selftest=1', viewport: { width: 1280, height: 800 }, reduced: true },
];

let failed = 0;
if (SHOTS) await mkdir(SHOTS, { recursive: true });
for (const run of runs) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/404|Failed to load resource/.test(m.text()) && errors.push(m.text()));
  await page.setViewport(run.viewport);
  if (run.reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(`http://localhost:4179/${run.query}`, { waitUntil: 'load' });
  await page.waitForFunction(() => /SELFTEST/.test(document.getElementById('selftest')?.textContent ?? ''), { timeout: 30000 });
  const report = await page.$eval('#selftest', (el) => el.innerText.trim());
  const mode = await page.evaluate(() => document.documentElement.dataset.city);
  const ok = report.startsWith('SELFTEST PASS') && errors.length === 0;
  if (!ok) failed++;
  console.log(`[${run.name}] map=${mode} ${report.replace(/\n/g, ' | ')}${errors.length ? ` | page errors: ${errors.join(' ; ')}` : ''}`);
  if (SHOTS) {
    await new Promise((r) => setTimeout(r, 1500));
    await page.screenshot({ path: `${SHOTS}/${run.name}.png` });
    await page.evaluate(() => window.scrollTo(0, document.getElementById('city').getBoundingClientRect().top + scrollY + innerHeight * 1.2));
    await new Promise((r) => setTimeout(r, 2000));
    await page.screenshot({ path: `${SHOTS}/${run.name}-city.png` });
  }
  await page.close();
}

await browser.close();
server.close();
process.exit(failed ? 1 : 0);
