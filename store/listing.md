# Store listing text

Paste from here. Everything is plain text (the Chrome Web Store does not render Markdown). Same text
for both stores unless a section says otherwise.

## Name

LinkedIn Nonsense

(Comes from `manifest.json`. Scott's choice on Dec 6 2026, knowing the risk: LinkedIn's brand rules
say a third party's product name must not lead with their name or suggest they endorse it, so a
store reviewer may ask for a rename. The fallback is "Nonsense for LinkedIn"; how to switch is in
`CLAUDE.md`. The "Not affiliated" line at the end of the long description stays either way.)

## Short description

Chrome summary (from the manifest, 117 of 132 characters):

Replaces the posts in your LinkedIn feed with harmless nonsense: random Wikipedia articles and fake corporate poetry.

Firefox summary (up to 250 characters, 193 used):

Replaces the posts in your LinkedIn feed with harmless nonsense: random Wikipedia articles and fake corporate poetry. Messages and jobs still work. One click turns it off. Free and open source.

## Long description

Replaces the posts in your LinkedIn feed with harmless nonsense.

Every post becomes a card: either a random Wikipedia article or a short corporate poem from someone who does not exist ("Head of Circling Back", "Fractional Visionary"). Posts that load as you scroll get covered too. The news box on the right gets five made-up headlines instead, mostly about AI, sometimes crypto, new on every load.

I still use LinkedIn for messages and jobs. I just did not want the feed. This is one of a few small tools I am making to take the algorithm out of the things I open every day.

What it does not touch: messages, jobs, notifications, search, profiles and company pages. The real posts and news are hidden, not deleted, so LinkedIn keeps working and nothing is lost.

Click the jester hat button in the toolbar to turn it off. The real posts and news come back right away, no reload. Click again to turn it back on.

Privacy: it collects nothing. No account, no analytics, no tracking. It never reads or sends what is in your feed. To fill some cards it asks Wikipedia for a random article, without cookies, and some poems show a random photo from picsum.photos. The only thing it stores is whether it is on or off.

Free and open source (MIT): https://github.com/NelsonScott/linkedin-nonsense

Not affiliated with or endorsed by LinkedIn. LinkedIn is a trademark of LinkedIn Corporation.

## Category

- Chrome: Lifestyle > Social Networking. ("Just for Fun" is the other honest choice.)
- Firefox: Social & Communication, and Games & Entertainment (AMO allows two).

## Links

- Homepage: https://github.com/NelsonScott/linkedin-nonsense
- Support: https://github.com/NelsonScott/linkedin-nonsense/issues
- Privacy policy: https://github.com/NelsonScott/linkedin-nonsense/blob/main/PRIVACY.md
- Firefox licence: MIT License

## Images

| File | Size | Where |
| --- | --- | --- |
| `chrome-icon-128.png` | 128x128, 96 px art + 16 px transparent padding | Chrome store icon (also inside the package) |
| `firefox-icon-64.png` | 64x64 | AMO uses the package icons; upload only if asked |
| `screenshot-1-on.png` | 1280x800 | Both stores, first |
| `screenshot-2-poems.png` | 1280x800 | Both stores |
| `screenshot-3-off.png` | 1280x800 | Both stores, caption: "Turned off: the real feed, back without a reload." |
| `promo-small-440x280.png` | 440x280 | Chrome small promo tile |
| `promo-marquee-1400x560.png` | 1400x560 | Chrome marquee tile (optional, only used if featured) |

Screenshot captions (AMO lets you add one per image):

1. Each post in the feed becomes a random Wikipedia article or a fake corporate poem. The news is made up too.
2. Corporate poetry from people who do not exist.
3. Turned off: the real feed, back without a reload.

The screenshots use a made-up feed page (`test/demo-feed.html`), not LinkedIn's site: no LinkedIn
logo, no real people. Regenerate with `cd test && node store-assets.mjs`.

## Chrome: Privacy practices tab

Single purpose:

Replaces the posts in the LinkedIn feed and its news box with nonsense (random Wikipedia articles and generated parody text), with a toolbar button to turn that off and on.

Permission justifications:

- storage: Remembers one setting, whether the user turned the extension off, so it stays off after a reload.
- Host permission https://www.linkedin.com/*: The content script runs on LinkedIn pages to find the feed and put a card over each post and the news box. It does not read or send the contents of the page.

Are you using remote code? No, I am not using remote code. (All JavaScript is in the package. The Wikipedia API returns JSON that is shown as text.)

Data usage: tick none of the data types. Then tick all three certifications:

- I do not sell or transfer user data to third parties, outside of the approved use cases.
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.

Privacy policy URL: https://github.com/NelsonScott/linkedin-nonsense/blob/main/PRIVACY.md

## Firefox (AMO): data collection and review

- Data collection: declared in the manifest as `data_collection_permissions: { required: ["none"] }`,
  so AMO shows "This add-on does not collect data". Nothing to tick.
- Privacy policy: not required when nothing is collected. Paste PRIVACY.md anyway if the form offers it.
- Source code: not needed. The package is the plain, unminified source.
- Firefox for Android: leave unticked. It has not been tested on Android.

## Notes to reviewer (both stores)

The extension only acts on the LinkedIn feed (https://www.linkedin.com/feed/), which needs a
LinkedIn login. Without one: the source repo has a mock feed page and a headless test that loads the
extension into Chrome and Firefox (README, Development). Toggle it with the toolbar button. Network
requests: en.wikipedia.org (random article API, no cookies) from the background script, and images
from picsum.photos. No data is collected.
