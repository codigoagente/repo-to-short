#!/usr/bin/env node
// Screenshot of a web page (a GitHub repo, its README, a docs page or your local app) to use in a `captura` scene.
//
// Usage: node capture.mjs <url> <out.png> [--readme] [--height 1000] [--width 1280]
//   --readme   only the README box of a GitHub repo page (article.markdown-body)
//   --height   viewport height in CSS pixels (default 1000); the PNG is taken at 2x
//
// Needs Playwright with Chromium (npm i -g playwright && npx playwright install chromium).
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = await import('playwright'); }

const [url, out] = process.argv.slice(2);
if (!url || !out) { console.error('usage: node capture.mjs <url> <out.png> [--readme] [--height N] [--width N]'); process.exit(1); }
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? Number(process.argv[i + 1]) : d; };
const width = arg('--width', 1280), height = arg('--height', 1000);

const browser = await pw.chromium.launch();
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, colorScheme: 'dark' });
await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
if (process.argv.includes('--readme')) {
  const el = page.locator('article.markdown-body').first();
  await el.screenshot({ path: out });
} else {
  await page.screenshot({ path: out });
}
await browser.close();
console.log('saved', out);
