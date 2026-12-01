// Renders public/og.png (1200x630) from the built site.
// Usage: node scripts/og.mjs http://localhost:4173/?nowebgl=1 public/og.png
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const [url, out] = process.argv.slice(2);
const inject = readFileSync(new URL('./og-inject.js', import.meta.url), 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
const result = await page.evaluate(inject);
if (result !== 'ok') throw new Error('og inject failed: ' + result);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(800);
await page.screenshot({ path: out });
await browser.close();
console.log('wrote', out);
