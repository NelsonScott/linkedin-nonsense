# Submit checklist

Everything is built and checked. What is left is a read-through, the GitHub push, and the submit
buttons. Text to paste is in `store/listing.md`. Packages come from `scripts/build.sh`:

- Chrome: `dist/linkedin-nonsense-chrome.zip`
- Firefox: `dist/linkedin-nonsense-firefox.zip`

Version 1.0.0. Bump `version` in `manifest.json` and rebuild for any later upload.

## 0. Before anything

1. Read `README.md`, `PRIVACY.md` and `store/listing.md`. The packages ship as "LinkedIn Nonsense"
   (chosen Dec 6). If a store rejects the name, switch to "Nonsense for LinkedIn" (see `CLAUDE.md`),
   rebuild, bump `version`, resubmit.
2. Optional but worth it: in your own Chrome, `chrome://extensions`, Developer mode, Load unpacked,
   pick `dist/chrome`, open your feed and check the posts are covered. The selectors were last checked
   against the live feed in September; the mock tests cannot catch a LinkedIn markup change.
   Remove it again afterwards so it does not clash with the store copy.

## 1. GitHub (first, so the privacy policy and homepage links resolve)

```bash
cd ~/projects/linkedin-nonsense
gh repo create NelsonScott/linkedin-nonsense --public --source . --remote origin \
  --description "Browser extension that replaces the posts in your LinkedIn feed with harmless nonsense. Chrome and Firefox." \
  --homepage "https://github.com/NelsonScott/linkedin-nonsense" --push
gh repo edit NelsonScott/linkedin-nonsense --add-topic browser-extension --add-topic chrome-extension \
  --add-topic firefox-addon --add-topic linkedin --add-topic feed-blocker
git tag v1.0.0 && git push origin v1.0.0
scripts/build.sh && gh release create v1.0.0 dist/linkedin-nonsense-chrome.zip dist/linkedin-nonsense-firefox.zip \
  --title "v1.0.0" --notes "First public release. Load the zip for your browser, or install from the stores once approved."
```

Check: https://github.com/NelsonScott/linkedin-nonsense/blob/main/PRIVACY.md opens.

## 2. Chrome Web Store

Needs a developer account: one-time $5 registration fee, 2-step verification on the Google account,
and accepting the developer agreement. Register at
https://chrome.google.com/webstore/devconsole

1. New item, upload `dist/linkedin-nonsense-chrome.zip`.
2. Store listing tab: paste the long description, category Lifestyle > Social Networking, language
   English. Upload `store/chrome-icon-128.png`, the three `screenshot-*.png`, `promo-small-440x280.png`
   and (optional) `promo-marquee-1400x560.png`. Homepage and support URLs from `listing.md`.
3. Privacy practices tab: single purpose, the two justifications, remote code No, no data types, the
   three certifications, privacy policy URL. All in `listing.md`.
4. Distribution: Public, all regions. If asked about trader status (EU), pick non-trader.
5. Test instructions field: paste "Notes to reviewer".
6. Submit for review. Review is usually a few days.

## 3. Firefox Add-ons (AMO)

Needs a free Firefox account and accepting the AMO developer agreement on first submit.
https://addons.mozilla.org/developers/addon/submit/

1. "On this site" (listed). Upload `dist/linkedin-nonsense-firefox.zip`. Validation should show
   0 errors, 0 warnings (same as `web-ext lint`).
2. Compatibility: Firefox only, leave Android unticked.
3. Source code: No (plain unminified source).
4. Listing: name and summary from `listing.md`, categories Social & Communication + Games &
   Entertainment, licence MIT, homepage and support URLs, privacy policy (paste `PRIVACY.md`).
5. Screenshots: the three `screenshot-*.png` with the captions in `listing.md`.
6. Notes to reviewer: paste from `listing.md`. Submit.

## 4. After approval

1. Put the two store links into `README.md` (search for `STORE-LINK`), commit, push.
2. Remove any unpacked or locally installed dev copy and install from the stores instead (the
   Firefox build uses the same add-on id, so a local copy would clash). Machine-specific notes are in
   `CLAUDE.local.md`.
