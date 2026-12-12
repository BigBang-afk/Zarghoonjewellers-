// Play Store phone screenshots (1080 x 1920) of the real app with the shop's live data.
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = 'dist';
const OUT = 'shots';
mkdirSync(OUT, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml' };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
page.on('pageerror', (e) => console.log('page error:', e.message));
await page.route('http://app/**', (r) => {
  const p = new URL(r.request().url()).pathname.slice(1) || 'index.html';
  const f = join(DIST, p);
  if (!existsSync(f)) return r.fulfill({ status: 404, body: '' });
  return r.fulfill({ body: readFileSync(f), contentType: types[extname(f)] || 'application/octet-stream' });
});

const wait = (ms) => page.waitForTimeout(ms);
const shot = async (name) => { await wait(2500); await page.screenshot({ path: `${OUT}/${name}.png` }); console.log('saved', name); };

await page.goto('http://app/index.html');
await page.waitForSelector('.rate-cell', { timeout: 30000 }).catch(() => console.log('rates did not load'));
await shot('1-home');
await page.evaluate(() => window.scrollTo(0, 560));
await shot('2-home-collections');
await page.evaluate(() => window.scrollTo(0, 0));
await page.click('.rail .pcard').catch(() => undefined);
await shot('3-product');
await page.evaluate(() => document.querySelector('.stack-pane')?.scrollTo(0, 420));
await shot('4-product-price');
await page.click('.stack-pane .hdr .icon-btn').catch(() => undefined);
await page.click('.tabbar button:nth-child(2)');
await shot('5-shop');
await page.click('.tabbar button:nth-child(3)');
await shot('6-gold-rate');
await page.click('.tabbar button:nth-child(5)');
await shot('7-services');
await page.click('text=اردو');
await page.click('.tabbar button:nth-child(1)');
await shot('8-urdu');
await browser.close();
