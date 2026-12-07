// Finds LinkedIn's feed and covers every post with a nonsense card. The real post is hidden (CSS),
// not deleted, so LinkedIn's own framework keeps working and the toolbar toggle is instant and
// reversible. Re-applies as LinkedIn lazy-loads posts or re-creates the feed (SPA navigation).
// Everything else (messages, jobs, notifications, profiles) is untouched.
(() => {
  const api = globalThis.browser ?? chrome;
  // Selectors: classic LinkedIn DOM, the newer "componentkey" DOM, and the local test fixture.
  const FEED = 'main .scaffold-finite-scroll__content, main [data-finite-scroll-hotkey-context="FEED"], [data-testid="mainFeed"], #ln-mock-feed';
  const POST = 'div[data-id^="urn:li:activity"], div[data-urn^="urn:li:activity"], div[data-id^="urn:li:aggregate"], .feed-shared-update-v2, [role="listitem"][componentkey*="urn:li:activity"], [role="listitem"][componentkey^="update-card"], [data-testid="mainFeed"] [role="listitem"], .ln-mock-post';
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
  function apply() {
    if (!enabled) return;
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
    document.querySelectorAll('.ln-card, .ln-banner').forEach((e) => e.remove());
    document.querySelectorAll('.ln-replaced').forEach((e) => e.classList.remove('ln-replaced'));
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
