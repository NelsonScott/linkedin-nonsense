// Finds LinkedIn's feed and covers every post with a nonsense card. The real post is hidden (CSS),
// not deleted, so LinkedIn's own framework keeps working and the toolbar toggle is instant and
// reversible. Re-applies as LinkedIn lazy-loads posts or re-creates the feed (SPA navigation).
// The news module in the right-hand sidebar gets made-up headlines the same way.
// Everything else (messages, jobs, notifications, profiles) is untouched.
(() => {
  const api = globalThis.browser ?? chrome;
  // Selectors: classic LinkedIn DOM, the newer "componentkey" DOM, and the local test fixture.
  const FEED = 'main .scaffold-finite-scroll__content, main [data-finite-scroll-hotkey-context="FEED"], [data-testid="mainFeed"], #ln-mock-feed';
  const POST = 'div[data-id^="urn:li:activity"], div[data-urn^="urn:li:activity"], div[data-id^="urn:li:aggregate"], .feed-shared-update-v2, [role="listitem"][componentkey*="urn:li:activity"], [role="listitem"][componentkey^="update-card"], [data-testid="mainFeed"] [role="listitem"], .ln-mock-post';
  // News module: known ids/classes first (classic DOM, unverified against the current site), then
  // any sidebar heading reading "LinkedIn News" (a brand name, the same in most languages), "Top stories"
  // or "Today's news". If nothing matches, the sidebar is left alone.
  const NEWS = '#feed-news-module, .news-module, [data-view-name="news-module"]';
  const SIDE = 'aside, [role="complementary"]';
  const HEADING = 'h1, h2, h3, h4, h5, h6, [role="heading"]';
  const NEWS_TITLE = /^(linkedin news|top stories|today['’]s news)\b/i;
  let enabled = true, n = 0;

  const el = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text ?? '' });

  function fillCard(c, body, who, img, src) {
    const head = el('div', 'ln-head');
    head.appendChild(el('div', 'ln-avatar'));
    const id = el('div', '');
    id.append(el('div', 'ln-name', who.name), el('div', 'ln-title', who.title));
    head.appendChild(id);
    const parts = [head, el('div', 'ln-body', body)];
    if (img) { const i = el('img', ''); i.loading = 'lazy'; i.alt = ''; i.onerror = () => i.remove(); i.src = img; parts.push(i); }
    if (src) { const s = el('div', 'ln-src'); const a = el('a', '', src.label); a.href = src.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; s.append('from ', a); parts.push(s); }
    c.replaceChildren(...parts);
  }
  function makeCard(i) {
    const c = el('div', 'ln-card');
    const who = Nonsense.fakeAuthor();
    // Shown immediately, so the real post never lingers while Wikipedia answers.
    fillCard(c, Nonsense.corporatePoem(), who, Math.random() < 0.5 ? Nonsense.picsum(who.name + i) : null, null);
    if (i % 2 === 0) {
      Promise.resolve(api.runtime.sendMessage('ln-wiki'))
        .then((f) => f && fillCard(c, `${f.title}\n\n${f.text}`, { name: 'Wikipedia', title: 'Random article, as a treat' }, f.image, { url: f.url, label: 'Wikipedia' }))
        .catch(() => { /* offline or blocked: keep the poem */ });
    }
    return c;
  }
  function makeNews() {
    const c = el('div', 'ln-news');
    c.append(el('div', 'ln-news-title', 'Top stories'), el('div', 'ln-news-sub', 'None of this happened'));
    const ul = el('ul', '');
    for (const h of Nonsense.headlines(5)) { const li = el('li', ''); li.append(el('div', 'ln-news-h', h.title), el('div', 'ln-news-meta', h.meta)); ul.append(li); }
    c.append(ul);
    return c;
  }
  const isNewsTitle = (h) => NEWS_TITLE.test(h.textContent.replace(/\s+/g, ' ').trim());
  function findNews() {
    const found = new Set(document.querySelectorAll(NEWS));
    for (const h of document.querySelectorAll(SIDE.split(', ').map((s) => HEADING.split(', ').map((x) => `${s} ${x}`).join(', ')).join(', '))) {
      if (h.closest('.ln-news') || !isNewsTitle(h)) continue;
      // Climb to the module's box: stop below the sidebar itself or before taking in another section.
      let m = h;
      while (m.parentElement && !m.parentElement.matches(`${SIDE}, main, body`) &&
             ![...m.parentElement.querySelectorAll(HEADING)].some((o) => !o.closest('.ln-news') && !isNewsTitle(o))) m = m.parentElement;
      if (m !== h && m.querySelectorAll('li, a[href], p').length >= 2) found.add(m);
    }
    const list = [...found].filter((m) => !m.closest(FEED) && !m.querySelector(FEED) && !m.matches('main, body, html'));
    return list.filter((m) => !list.some((o) => o !== m && o.contains(m)));   // outermost only
  }
  function apply() {
    if (!enabled) return;
    try {
      for (const m of findNews()) {
        m.classList.add('ln-news-replaced');
        if (!m.querySelector(':scope > .ln-news')) m.append(makeNews());
      }
    } catch { /* never let the sidebar break the feed */ }
    for (const feed of document.querySelectorAll(FEED)) {
      if (!feed.querySelector(':scope > .ln-banner')) feed.prepend(el('div', 'ln-banner', `${api.runtime.getManifest().name} is on: the feed below is fiction. Click the toolbar button to turn it off.`));
      for (const post of feed.querySelectorAll(POST)) {
        if (post.parentElement?.closest('.ln-replaced')) continue;       // nested match inside a covered post
        if (post.querySelector(':scope > .ln-card')) { post.classList.add('ln-replaced'); continue; }
        post.classList.add('ln-replaced');
        post.append(makeCard(n++));
      }
    }
  }
  function unapply() {
    document.querySelectorAll('.ln-card, .ln-banner, .ln-news').forEach((e) => e.remove());
    document.querySelectorAll('.ln-replaced').forEach((e) => e.classList.remove('ln-replaced'));
    document.querySelectorAll('.ln-news-replaced').forEach((e) => e.classList.remove('ln-news-replaced'));
  }

  let queued = false;
  const schedule = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; apply(); }); };
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });

  api.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes.enabled) return;
    enabled = changes.enabled.newValue !== false;
    if (enabled) apply(); else unapply();
  });
  Promise.resolve(api.storage.local.get('enabled')).catch(() => ({})).then(({ enabled: e = true } = {}) => { enabled = e !== false; apply(); });
})();
