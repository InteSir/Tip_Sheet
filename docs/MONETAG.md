> **REMOVED 21 Dec 2026.** All Monetag scripts, config, verification and policy wording were removed after Pinterest blocked the-tipsheet.com as possible spam. Future ads via Google AdSense only. This file is kept as history; the wiring described below no longer exists.

# Monetag ads: how they're wired

Formats in use (Intesar, 30 Nov 2026): **Vignette Banner** and **In-Page Push** only.
No popunders or OnClick, so **never use a MultiTag code** (it bundles those formats).

| What | Where | MERN equivalent |
| --- | --- | --- |
| Settings and pasted codes | `src/_data/site.js` → `monetag: { ... }` | a `config.js` / `.env` object |
| Rule "may this page show ads?" | `eleventy.config.js` → `adsAllowed` filter | a small helper / middleware |
| Where the tags are printed | `src/_includes/layouts/base.njk` (meta tag in `<head>`, zone codes just before `</body>`) | the root `<App>` / `index.html` shell |
| Legal wording that appears only while ads are on | `src/pages/privacy-policy.md`, `src/pages/affiliate-disclosure.md`, `src/pages/editorial-standards.md`, footer `src/_includes/partials/footer.njk` | `{enabled && <Section/>}` |
| Safety check at build time | `tools/check-site.js` → "Monetag ads" block | a CI test |

## The settings

```js
monetag: {
  enabled: false,                 // master switch
  policyDate: "December 1, 2026", // "Last updated" on privacy + affiliate pages while ads are on
  verifyMeta: "",                 // only the content="..." value of <meta name="monetag" ...>
  vignette: ``,                   // full Vignette Banner code, <script> tags included
  inPagePush: ``,                 // full In-Page Push code, <script> tags included
  excludePaths: [ ... ],          // pages that never show ads ("/x/*" = everything under /x/)
}
```

- `verifyMeta` prints on **every** page as soon as it's filled in, even while `enabled` is false,
  because Monetag must verify the site before it will give you zone codes.
- Zone codes print only when `enabled: true`, the code isn't empty, the page didn't set
  `ads: false` in its front matter, and the URL isn't in `excludePaths`.
- Paste codes inside backticks (`` ` ``) so their quotes don't need escaping.

## Ad-free pages (default)

`/press-on-nails/problem-solver/`, `/press-on-nails/sizing/`, `/press-on-nails/prep-checklist/`,
`/privacy-policy/`, `/terms/`, `/affiliate-disclosure/`, `/editorial-standards/`,
`/how-we-use-ai-images/`, `/contact/` (and `/contact/thanks/`), `/saved/`, `/404.html`.
To make any other page ad-free, add `ads: false` to its front matter or add its URL to the list.

## Build checks

`npm run check` fails the build if an ad-free page contains an ad code, if any page has an ad
code while `enabled` is false, if the Problem Solver or privacy policy is removed from the
exclusion list, if ads are on but the privacy policy doesn't mention Monetag, or if a pasted code
looks like a popunder/OnClick zone.

## Optional: sw.js verification instead of the meta tag

Monetag's "upload a file" option needs `sw.js` at the site root (`https://the-tipsheet.com/sw.js`).
If you ever use it: save Monetag's file as `src/sw.js`, then add this line next to the other
`addPassthroughCopy` lines in `eleventy.config.js`:

```js
eleventyConfig.addPassthroughCopy({ "src/sw.js": "sw.js" });
```

It isn't added now; the meta-tag method needs no extra file.
