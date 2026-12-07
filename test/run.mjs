// Headless QA in real Chrome and real Firefox, each in a throwaway profile (never a live one).
// Serves a mock feed (LinkedIn class names + LinkedIn-like CSP header) on 127.0.0.1, loads a
// TEST COPY of the built store package (dist/chrome or dist/firefox, run scripts/build.sh first) whose
// manifest additionally matches http://127.0.0.1/* (the shipped manifest matches linkedin.com only), and asserts: posts covered, late post covered, banner,
// Wikipedia card fetched despite page CSP, news sidebar replaced (and nothing else in the sidebar),
// toggle off restores the real posts and news, toggle on re-covers.
//   /usr/bin/node run.mjs [chrome|firefox|both]
import puppeteer from 'puppeteer-core';
import { createServer } from 'node:http';
import { readFileSync, mkdtempSync, cpSync, writeFileSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';

const here = new URL('.', import.meta.url).pathname;
const root = resolve(here, '..');
const which = process.argv[2] ?? 'both';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// LinkedIn's real policy (Sep 2026): connect-src is an allow-list without wikipedia; img-src is *.
const CSP = "default-src 'none'; connect-src 'self' *.licdn.com *.linkedin.com; img-src data: blob: *; script-src 'unsafe-inline'; style-src 'unsafe-inline'";
const srv = createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'text/html', 'content-security-policy': CSP });
  res.end(readFileSync(resolve(here, 'mock-feed.html')));
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/feed/`;

// Test copy of a built package with a localhost match added.
const work = mkdtempSync(join(tmpdir(), 'ln-nonsense-test-'));
function testCopy(name, dir = join(work, `ext-${name}`)) {
const ext = dir;
cpSync(join(root, 'dist', name), ext, { recursive: true });
const m = JSON.parse(readFileSync(join(ext, 'manifest.json'), 'utf8'));
m.content_scripts[0].matches.push('http://127.0.0.1/*');
m.host_permissions.push('http://127.0.0.1/*');
// Test-only hook (never shipped): lets the page ask the background to run the same toggle() the
// toolbar click runs. Needed for Firefox, where WebDriver BiDi cannot reach the background page.
m.content_scripts[0].js.push('test-hook.js');
writeFileSync(join(ext, 'test-hook.js'), "document.addEventListener('ln-test-toggle', () => (globalThis.browser ?? chrome).runtime.sendMessage('ln-test-toggle'));\n");
writeFileSync(join(ext, 'background.js'), readFileSync(join(ext, 'background.js'), 'utf8') + "\napi.runtime.onMessage.addListener((msg) => { if (msg === 'ln-test-toggle') toggle(); });\n");
writeFileSync(join(ext, 'manifest.json'), JSON.stringify(m, null, 2));
return ext;
}

const stats = (p) => p.evaluate(() => {
  const vis = (e) => !!e && getComputedStyle(e).display !== 'none' && e.getClientRects().length > 0;
  const posts = [...document.querySelectorAll('[data-post]')];
  return {
    posts: posts.length,
    covered: posts.filter((e) => e.querySelectorAll('.ln-card').length === 1 && vis(e.querySelector('.ln-card'))).length,
    realVisible: posts.filter((e) => vis(e.querySelector('p'))).length,
    outsideUntouched: vis(document.querySelector('#outside p')) && !document.querySelector('#outside .ln-card'),
    cards: document.querySelectorAll('.ln-card').length,
    wiki: document.querySelectorAll('.ln-src').length,
    banner: vis(document.querySelector('.ln-banner')),
    sample: document.querySelector('.ln-body')?.textContent.slice(0, 80),
    newsCards: document.querySelectorAll('.ln-news').length,
    newsItems: document.querySelectorAll('.ln-news li').length,
    newsRealVisible: [...document.querySelectorAll('[data-story]')].filter(vis).length,
    newsHeadlines: [...document.querySelectorAll('.ln-news .ln-news-h')].map((e) => e.textContent).join(' | '),
    sideUntouched: vis(document.querySelector('#decoy li')) && !document.querySelector('#decoy .ln-news') && vis(document.querySelector('#not-side p')) && !document.querySelector('#not-side .ln-news'),
  };
});

async function run(name) {
  const profile = mkdtempSync(join(work, `${name}-profile-`));
  const opts = name === 'chrome'
    ? { browser: 'chrome', executablePath: '/usr/bin/google-chrome', headless: true, pipe: true, enableExtensions: true, userDataDir: profile, args: ['--no-first-run', '--no-default-browser-check'] }
    : { browser: 'firefox', executablePath: '/usr/bin/firefox', headless: true, userDataDir: profile };
  const b = await puppeteer.launch(opts);
  const fails = [];
  const check = (label, ok, got) => { console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}${ok ? '' : ' -> ' + JSON.stringify(got)}`); if (!ok) fails.push(label); };
  try {
    console.log(`\n[${name}] ${await b.version()}`);
    const id = await b.installExtension(testCopy(name));
    console.log(`  installed test copy of dist/${name}, id=${id}`);
    const p = await b.newPage(); await p.setViewport({ width: 700, height: 1200 });
    p.on('pageerror', (e) => console.log('  PAGEERROR', e.message));
    await p.goto(url, { waitUntil: 'load' });
    await sleep(6000);                                   // late post arrives at 1.5 s; Wikipedia needs the network
    let s = await stats(p); console.log('  on :', JSON.stringify(s));
    check('5 posts (nested classic, bare, componentkey, update-card under mainFeed, late-loaded) each covered by exactly one card', s.posts === 5 && s.covered === 5 && s.cards === 5, s);
    check('no real post text visible', s.realVisible === 0, s);
    check('banner shown', s.banner, s);
    check('post outside the feed container untouched', s.outsideUntouched, s);
    check('Wikipedia card fetched despite page CSP connect-src', s.wiki >= 1, s);
    check('news module replaced by one card of 5 made-up headlines, real stories hidden', s.newsCards === 1 && s.newsItems === 5 && s.newsRealVisible === 0, s);
    check('other sidebar section and a "Top stories" heading outside the sidebar untouched', s.sideUntouched, s);
    const firstNews = s.newsHeadlines;
    await p.screenshot({ path: resolve(here, `shot-${name}-on.png`), fullPage: true });

    // Toggle OFF. Chrome: fire the real action.onClicked event in the service worker.
    // Firefox: BiDi cannot reach the event page, so the test hook asks it to run the same toggle().
    const toggle = await makeToggle(name, b, id, p);
    await toggle(); await sleep(800);
    s = await stats(p); console.log('  off:', JSON.stringify(s));
    check('toggle off: real posts back, no cards, no banner', s.realVisible === 5 && s.cards === 0 && !s.banner, s);
    check('toggle off: real news back, no news card', s.newsCards === 0 && s.newsRealVisible === 5 && s.sideUntouched, s);
    await p.reload({ waitUntil: 'load' }); await sleep(2500);
    s = await stats(p); console.log('  off+reload:', JSON.stringify(s));
    check('stays off after reload', s.realVisible === 5 && s.cards === 0, s);
    await toggle(); await sleep(1500);
    s = await stats(p); console.log('  on again:', JSON.stringify(s));
    check('toggle on again: covered without reload', s.covered === 5 && s.realVisible === 0 && s.banner, s);
    check('toggle on again: news replaced, with different headlines', s.newsCards === 1 && s.newsItems === 5 && s.newsRealVisible === 0 && s.newsHeadlines !== firstNews, s);
  } finally { await b.close().catch(() => {}); }
  return fails;
}

async function makeToggle(name, b, id, page) {
  if (name === 'chrome') {
    const t = await b.waitForTarget((t) => t.type() === 'service_worker' && t.url().includes(id), { timeout: 10000 });
    const w = await t.worker();
    return () => w.evaluate(() => new Promise((res) => { chrome.action.onClicked.dispatch({ id: 0 }); setTimeout(res, 300); }));
  }
  return () => page.evaluate(() => { document.dispatchEvent(new Event('ln-test-toggle')); });
}

let failed = [];
for (const name of which === 'both' ? ['chrome', 'firefox'] : [which]) {
  try { failed.push(...(await run(name)).map((f) => `${name}: ${f}`)); }
  catch (e) { console.log(`  ERROR ${e.stack ?? e}`); failed.push(`${name}: ${e.message}`); }
}
srv.close(); rmSync(work, { recursive: true, force: true });
console.log(failed.length ? `\nFAIL\n${failed.join('\n')}` : '\nPASS');
process.exit(failed.length ? 1 : 0);
