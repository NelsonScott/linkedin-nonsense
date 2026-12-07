// 1) Toolbar click toggles the extension on/off. Content scripts react live via storage.onChanged.
// Runs as a service worker in Chrome and as an event page in Firefox (see manifest "background").
const api = globalThis.browser ?? chrome;

async function isEnabled() {
  const { enabled = true } = await api.storage.local.get('enabled');
  return enabled;
}
async function syncBadge() {
  const on = await isEnabled();
  await api.action.setBadgeText({ text: on ? '' : 'off' });
  await api.action.setBadgeBackgroundColor({ color: '#666' });
  await api.action.setTitle({ title: `${api.runtime.getManifest().name} is ${on ? 'on' : 'off'} (click to toggle)` });
}
async function toggle() {
  await api.storage.local.set({ enabled: !(await isEnabled()) });
  await syncBadge();
}
api.action.onClicked.addListener(toggle);
api.runtime.onInstalled.addListener(syncBadge);
api.runtime.onStartup.addListener(syncBadge);

// 2) Random Wikipedia article for the content script. Fetched here, not in the page, because
// Firefox applies LinkedIn's CSP (connect-src allow-list) to content-script fetches; Chrome does not.
// MediaWiki's origin=* makes this an anonymous CORS request, so no extra host permission is needed.
const WIKI = 'https://en.wikipedia.org/w/api.php?action=query&generator=random&grnnamespace=0&grnlimit=1&prop=extracts|pageimages|info&inprop=url&exintro=1&explaintext=1&exsentences=3&piprop=thumbnail&pithumbsize=600&format=json&origin=*';
async function wikipediaFact() {
  const r = await fetch(WIKI, { cache: 'no-store', credentials: 'omit' });
  const p = Object.values((await r.json()).query.pages)[0];
  return { title: p.title, text: p.extract, url: p.fullurl, image: p.thumbnail?.source ?? null };
}
api.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg !== 'ln-wiki') return false;
  wikipediaFact().then(sendResponse, () => sendResponse(null));
  return true; // async response (works in both Chrome and Firefox)
});
