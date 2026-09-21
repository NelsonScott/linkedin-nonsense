# LinkedIn Nonsense

Covers every post in the LinkedIn feed with harmless nonsense: random Wikipedia articles, generated
corporate poetry from fictional thought leaders, and pictures of nothing in particular. One MV3
codebase for **Chrome and Firefox** (127+). Messages, jobs, notifications and profiles are untouched.

## Install

**Chrome** (permanent): `chrome://extensions` → *Developer mode* on → *Load unpacked* → pick
`~/projects/linkedin-nonsense`. Survives restarts. (An "Errors" note about `background.scripts` is
the Firefox half of the manifest; harmless.)

**Firefox, try it now** (gone on restart): `about:debugging#/runtime/this-firefox` →
*Load Temporary Add-on…* → pick `~/projects/linkedin-nonsense/manifest.json`.

**Firefox, permanent.** Fedora's Firefox is a release build (`MOZ_REQUIRE_SIGNING: true`), so
`xpinstall.signatures.required=false` is ignored and policies.json cannot install unsigned add-ons.
Two ways that do work:

- *No Mozilla account (Fedora-specific):* Fedora builds Firefox with `MOZ_UNSIGNED_SYSTEM_SCOPE`, so
  add-ons in the system extensions dir are not signature-checked. Fedora also sets
  `extensions.startupScanScopes=0`, so an existing profile will not notice a new one until you flip it:
  ```bash
  ./scripts/build.sh
  sudo install -Dm644 dist/linkedin-nonsense-firefox.xpi \
    "/usr/lib64/mozilla/extensions/{ec8030f7-c20a-464f-9b0e-13a3a9e97384}/linkedin-nonsense@scottnelson.xpi"
  ```
  then `about:config` → `extensions.startupScanScopes` = `8` → restart Firefox. Uninstall = delete that file.
- *Signed by Mozilla (works anywhere):* create API credentials at
  <https://addons.mozilla.org/developers/addon/api/key/>, then
  `npx web-ext sign --channel unlisted --api-key … --api-secret … --ignore-files 'test/**' 'scripts/**' 'dist/**'`
  and open the resulting `.xpi` in Firefox.

## Use

Open <https://www.linkedin.com/feed/>. A line at the top of the feed says "LinkedIn Nonsense is on",
and every post (including ones that load as you scroll) is a nonsense card. Click the blue **?!**
toolbar button (pin it from the puzzle-piece menu) to toggle: off restores the real posts instantly,
no reload; the button shows an `off` badge. The setting persists. No options page. The only network
calls are Wikipedia's random-article API (from the background script) and picsum.photos images.

## Test

```bash
cd test && /usr/bin/npm install && /usr/bin/node run.mjs        # or: run.mjs chrome | firefox
```
Drives the real `/usr/bin/google-chrome` and `/usr/bin/firefox` headless, each in a throwaway
profile, against `test/mock-feed.html` served with a LinkedIn-like CSP. The harness loads a temp copy
of the extension whose manifest also matches `http://127.0.0.1/*`; the shipped manifest matches
`https://www.linkedin.com/*` only (`scripts/build.sh` refuses to build otherwise).

## Notes

- Selectors live at the top of `content.js` (`FEED`, `POST`): classic class names plus the newer
  `componentkey` / `data-testid="mainFeed"` DOM. If LinkedIn renames things, that is the only place to touch.
- The real post is hidden, not deleted, so LinkedIn's own scripts keep working and the toggle is reversible.
- Wikipedia is fetched in `background.js` because Firefox applies the page's CSP to content-script
  `fetch()` (LinkedIn's `connect-src` would block it); Chrome does not.

## Verified against the real feed (2026-09-21)
LinkedIn's current markup has hashed class names and no `urn:li:activity` attributes. Real posts are
`div[role="listitem"][componentkey^="update-card-…"]`, nested several lazy-mount wrappers below
`[data-testid="mainFeed"]` (not direct children). v0.2.1 matches that. Tested headless on a snapshot of a
logged-in Firefox profile: 13 of 13 real posts covered, 0 real post text visible, no nested cards, nav intact.
If the feed ever shows through again, the selectors in `content.js` (`POST`) are the first thing to re-probe.
