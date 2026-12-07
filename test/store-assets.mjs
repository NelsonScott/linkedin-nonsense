// Renders the store images from the BUILT Chrome package (run scripts/build.sh first) in a throwaway
// headless Chrome profile, against test/demo-feed.html (a made-up feed page, no LinkedIn branding):
//   store/screenshot-1-on.png, -2-poems.png, -3-off.png      1280x800 (Chrome and Firefox)
//   store/promo-small-440x280.png, store/promo-marquee-1400x560.png
//   docs/before.png, docs/after.png                         README images
// Randomness and the Wikipedia picks are pinned so the images come out the same every run.
//   /usr/bin/node store-assets.mjs
import puppeteer from 'puppeteer-core';
import { createServer } from 'node:http';
import { readFileSync, mkdtempSync, cpSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';

const here = new URL('.', import.meta.url).pathname;
const root = resolve(here, '..');
const store = join(root, 'store'), docs = join(root, 'docs');
mkdirSync(docs, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const name = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8')).name;

const srv = createServer((req, res) => {
  if (req.url === '/icon.png') { res.writeHead(200, { 'content-type': 'image/png' }); return res.end(readFileSync(join(store, 'icon-512.png'))); }
  res.writeHead(200, { 'content-type': 'text/html' });
  res.end(readFileSync(resolve(here, 'demo-feed.html')));
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${srv.address().port}`;

// Test copy of dist/chrome: localhost match, seeded Math.random, fixed Wikipedia articles, toggle hook.
const work = mkdtempSync(join(tmpdir(), 'ln-nonsense-assets-'));
const ext = join(work, 'ext');
cpSync(join(root, 'dist', 'chrome'), ext, { recursive: true });
const m = JSON.parse(readFileSync(join(ext, 'manifest.json'), 'utf8'));
m.content_scripts[0].matches.push('http://127.0.0.1/*');
m.content_scripts[0].js.unshift('seed.js');
writeFileSync(join(ext, 'seed.js'), 'let __s = 12; Math.random = () => { __s = (__s * 16807) % 2147483647; return (__s - 1) / 2147483646; };\n');
writeFileSync(join(ext, 'manifest.json'), JSON.stringify(m, null, 2));
const TITLES = ['Boring, Oregon', 'Capybara', 'Spite house'];
writeFileSync(join(ext, 'background.js'), readFileSync(join(ext, 'background.js'), 'utf8')
  .replace("generator=random&grnnamespace=0&grnlimit=1&", "titles=__T__&")
  .replace('const r = await fetch(WIKI,', `const T = ${JSON.stringify(TITLES)}; globalThis.__i = (globalThis.__i ?? -1) + 1;\n  const r = await fetch(WIKI.replace('__T__', encodeURIComponent(T[globalThis.__i % T.length])),`));

const b = await puppeteer.launch({ browser: 'chrome', executablePath: '/usr/bin/google-chrome', headless: true, pipe: true,
  enableExtensions: true, userDataDir: join(work, 'profile'), args: ['--no-first-run', '--no-default-browser-check', '--hide-scrollbars'] });
try {
  const id = await b.installExtension(ext);
  const worker = await (await b.waitForTarget((t) => t.type() === 'service_worker' && t.url().includes(id))).worker();
  const toggle = () => worker.evaluate(() => new Promise((res) => { chrome.action.onClicked.dispatch({ id: 0 }); setTimeout(res, 300); }));

  const p = await b.newPage();
  await p.setViewport({ width: 1280, height: 800 });
  await p.goto(`${base}/feed/`, { waitUntil: 'load' });
  await sleep(7000);
  const cards = await p.$$eval('.ln-card', (c) => c.length);
  const wiki = await p.$$eval('.ln-src', (c) => c.length);
  const news = await p.$$eval('.ln-news li', (c) => c.length);
  if (cards !== 4 || wiki < 1 || news !== 5) throw new Error(`expected 4 cards, a Wikipedia card and 5 headlines, got ${cards} / ${wiki} / ${news}`);
  await p.screenshot({ path: join(store, 'screenshot-1-on.png') });
  await p.screenshot({ path: join(docs, 'after.png'), clip: { x: 315, y: 62, width: 575, height: 700 } });
  await p.evaluate(() => window.scrollTo(0, document.querySelectorAll('.ln-card')[1].getBoundingClientRect().top + scrollY - 70)); await sleep(1500);
  await p.screenshot({ path: join(store, 'screenshot-2-poems.png') });
  await p.evaluate(() => window.scrollTo(0, 0));
  await toggle(); await sleep(800);
  if (await p.$$eval('.ln-card, .ln-news', (c) => c.length)) throw new Error('toggle off left cards behind');
  await p.screenshot({ path: join(store, 'screenshot-3-off.png') });
  await p.screenshot({ path: join(docs, 'before.png'), clip: { x: 315, y: 62, width: 575, height: 700 } });

  // Promo tiles: plain HTML, the icon and the name, nothing from LinkedIn.
  const tile = (w, h, big) => `<!doctype html><html><body style="margin:0;width:${w}px;height:${h}px;background:#1d1d1d;display:flex;align-items:center;justify-content:center;gap:${big ? 48 : 22}px;font-family:system-ui,sans-serif;color:#fff">
    <img src="${base}/icon.png" style="width:${big ? 220 : 110}px;height:${big ? 220 : 110}px">
    <div><div style="font-size:${big ? 64 : 30}px;font-weight:700;line-height:1.1">${name.replace(' ', '<br>')}</div>
    <div style="font-size:${big ? 28 : 15}px;color:#f2b400;margin-top:${big ? 18 : 10}px">Your feed, replaced with nonsense.</div></div></body></html>`;
  for (const [w, h, big, file] of [[440, 280, false, 'promo-small-440x280.png'], [1400, 560, true, 'promo-marquee-1400x560.png']]) {
    await p.setViewport({ width: w, height: h });
    await p.goto(`${base}/blank`); await p.setContent(tile(w, h, big), { waitUntil: 'load' });
    await p.screenshot({ path: join(store, file) });
  }
  console.log(`ok: ${cards} cards (${wiki} from Wikipedia), ${news} headlines, toggle off clean; images written to store/ and docs/`);
} finally { await b.close().catch(() => {}); srv.close(); rmSync(work, { recursive: true, force: true }); }
