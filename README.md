<div align="center">

<img src="store/icon-512.png" width="96" alt="">

# LinkedIn Nonsense

**A browser extension that replaces the posts in your LinkedIn feed with harmless nonsense.**
Random Wikipedia articles, corporate poetry from people who do not exist, and pictures of nothing
in particular. Chrome and Firefox.

<img src="docs/before.png" width="400" alt="A made-up feed page with the extension off: posts about leadership lessons and B2B sales">
<img src="docs/after.png" width="400" alt="The same page with the extension on: the first post is now a Wikipedia article about Boring, Oregon">

</div>

> Not affiliated with or endorsed by LinkedIn. LinkedIn is a trademark of LinkedIn Corporation.
> Built with help from Claude. I tested it in Chrome and Firefox against a mock feed page and on my
> own feed.

I still use LinkedIn for messages and jobs. I just did not want the feed. This is one of a few small
tools I am making to take the algorithm out of the things I open every day.

## Install

- **Chrome, Edge, Brave:** Chrome Web Store <!-- STORE-LINK-CHROME -->(link once it is approved)
- **Firefox 142 or newer:** Firefox Add-ons <!-- STORE-LINK-FIREFOX -->(link once it is approved)

From source, if you want to read it first (about 210 lines of JavaScript):

- Chrome: `chrome://extensions`, turn on Developer mode, Load unpacked, pick this folder.
  Chrome shows a warning about `background.scripts` and `browser_specific_settings`. Those are the
  Firefox half of the manifest and are harmless. `scripts/build.sh` makes a clean Chrome-only copy
  in `dist/chrome` if the warning bothers you.
- Firefox: `about:debugging#/runtime/this-firefox`, Load Temporary Add-on, pick `manifest.json`.
  Temporary means it is gone when Firefox restarts.

## Use

Open your feed. A line at the top says the extension is on, and every post, including the ones that
load as you scroll, is now a nonsense card. Half of them are a random Wikipedia article, the rest are
generated corporate poetry. The news box on the right is replaced too, with five made-up headlines,
mostly about AI, sometimes crypto. They change every time the page loads.

Click the jester hat button in the toolbar to turn it off. The real posts come back right away, no reload,
and the button shows `off`. Click again to turn it back on. The setting is remembered. There is no
options page.

## What it does not touch

Only posts in the main feed and the news box next to it are covered. Messages, jobs, notifications, search, profiles and company
pages are left alone. The real posts and news are hidden, not deleted, so LinkedIn keeps working normally and
turning the extension off puts everything back.

## Privacy

The extension collects nothing. No account, no analytics, no tracking, and it never reads or sends
what is in your feed.

It does make two kinds of requests that LinkedIn would not:

- **Wikipedia.** For every other post it asks Wikipedia's public API for one random article
  (`en.wikipedia.org/w/api.php`). The request carries no cookies and nothing about the post it replaces.
  Like any website, Wikipedia sees your IP address.
- **picsum.photos.** Some poems come with a random stock photo from picsum.photos, loaded like any
  other image on the page.

The only thing it stores is whether it is on or off, in your browser's local extension storage.
Full policy: [PRIVACY.md](PRIVACY.md).

## Permissions

| Permission | Why |
| --- | --- |
| `storage` | Remembers whether you turned it off. |
| `https://www.linkedin.com/*` | Runs on LinkedIn pages so it can find the feed and cover the posts. |

## How it works

- `content.js` finds the feed and adds a nonsense card to each post. The CSS hides the post's own
  content while the card is there. A `MutationObserver` covers posts that load later, and the
  toolbar toggle adds or removes the cards live. It also looks for the news box in the sidebar (by
  its id, or a heading that reads "LinkedIn News", "Top stories" or "Today's news") and puts made-up
  headlines in it. If it finds no such box, it leaves the sidebar alone.
- `nonsense.js` makes the poems, names, job titles and headlines. Pure functions, no network.
- `background.js` handles the toolbar button and fetches the Wikipedia article. That fetch happens
  in the background script because Firefox applies LinkedIn's content security policy to requests
  made from the page, and that policy does not allow Wikipedia.
- The selectors are at the top of `content.js` (`FEED`, `POST`, `NEWS`). If LinkedIn changes its markup and
  the feed shows through again, that is the one place to fix.

## Development

```bash
scripts/build.sh                      # dist/linkedin-nonsense-chrome.zip and -firefox.zip
cd test && npm install
node run.mjs                          # headless Chrome and Firefox, throwaway profiles
npx web-ext lint --source-dir ../dist/firefox
node store-assets.mjs                 # store screenshots and promo tiles
```

`run.mjs` loads the built packages into real Chrome and Firefox (headless, each in a fresh profile)
against `test/mock-feed.html`, served with a LinkedIn-like content security policy. It checks that
every post is covered exactly once, a post added later is covered, nothing outside the feed is
touched, a Wikipedia card gets through the page's CSP, the news box gets five headlines while the
rest of the sidebar stays as it was, and the toggle turns it off and on without a
reload. The test copy also matches `127.0.0.1`; the shipped manifest only matches `www.linkedin.com`,
and `build.sh` refuses to build otherwise.

## License

MIT. See [LICENSE](LICENSE).
