# LinkedIn Nonsense: agent notes

MV3 browser extension, one source tree for Chrome and Firefox (142+). Covers posts in the LinkedIn
feed with nonsense cards (random Wikipedia article or generated corporate poem). Plain JS, no build
step, no dependencies at runtime.

- Product name lives in `manifest.json` `name` (and `action.default_title`); the badge title, the
  in-page banner and the promo tiles read it from the manifest. Repo and add-on id keep `linkedin-nonsense`.
- Name is "LinkedIn Nonsense": Scott's choice on Dec 6 2026, with the known risk that LinkedIn's brand
  rules (their name must not lead) get it rejected. Fallback "Nonsense for LinkedIn": change `name` +
  `action.default_title`, README title, PRIVACY, `store/` text, rebuild, rerun `store-assets.mjs`.
  Keep the "Not affiliated with or endorsed by LinkedIn" line in the listing and README.
- `manifest.json` is the cross-browser dev manifest. `scripts/build.sh` writes per-store copies:
  Chrome gets `background.service_worker` only and no `browser_specific_settings` / `default_area`;
  Firefox gets `background.scripts` only. It refuses a localhost match or a description over 132 chars.
- Selectors: `FEED` and `POST` at the top of `content.js`. LinkedIn's markup changes; re-probe there first.
- News sidebar (added Dec 6 2026): `NEWS` ids plus a heading-text match ("LinkedIn News", "Top stories",
  "Today's news") inside an `aside` / `[role="complementary"]`, climbing to the box that holds no other
  section heading. Never checked against the live site; does nothing if no match. Headlines:
  `Nonsense.headlines()` in `nonsense.js`, templates only, no real people or companies.
- Tests: `scripts/build.sh && cd test && node run.mjs` (real headless Chrome + Firefox, throwaway
  profiles, loads `dist/chrome` / `dist/firefox`). Lint: `npx web-ext lint --source-dir ../dist/firefox`.
  Store images: `node store-assets.mjs` (seeded, fixed Wikipedia titles).
- Icons: `scripts/icons.py` draws the shipped jester hat (candidate A1, Scott's pick Dec 6 2026) with
  PIL from the geometry of `store/icons/A1-jester-hat.svg`; 16 and 32 px use a simplified hat so they
  stay crisp. Rerun it, then `node store-assets.mjs`, after any change. No LinkedIn blue, no LinkedIn
  logo shape. The other candidates stay in `store/icons/` (sheet from `scripts/icon-sheet.mjs`).
- Store listing text and the submit checklist: `store/`. Bump `version` in `manifest.json` for every
  store upload.
- Copy (README, store text): plain, short, no em or en dashes, no marketing words. Write "Twitter", never "X".
- Never load the extension in a real logged-in profile from automation, never sign in to LinkedIn.
