// Global site settings. Edit these values first.
// On Netlify, process.env.URL is set automatically to your live address
// (e.g. https://your-site-name.netlify.app), so canonical URLs and share images stay correct.
export default {
  name: "The Tip Sheet",
  // Brand tagline (kept for the brand kit). While shopping is off it is NOT shown
  // on the site, because the site doesn't link any press-on sets yet.
  tagline: "Nail ideas, and the press-ons to match.",
  // The line the site shows in the footer, feed and default metadata during the soft launch.
  strapline: "Nail ideas, press-on know-how and small-space style.",
  description:
    "Nail inspiration by shape, length, color and finish, plus practical press-on help for sizing, prep, lifting and removal.",
  url: (process.env.URL || "https://the-tip-sheet.netlify.app").replace(/\/$/, ""),
  locale: "en_US",
  language: "en",
  // Shown in the top strip on every page. Update each season.
  announcement: { text: "New: 19 Christmas nail ideas, from classy coquette bows to stained glass", url: "/nail-ideas/christmas-nail-ideas/" },

  // Soft launch (Intesar, 26 Nov 2026): no products anywhere on the site.
  // While false, product cards, quick picks, match ratings and "shop" sections
  // never render, even though src/_data/products.json stays in the project for
  // a later monetisation phase. Set to true only when real, approved affiliate
  // links exist (see README "Turning shopping on later").
  shopping: false,
  // Pinterest website claim: paste ONLY the content value from Pinterest's <meta name="p:domain_verify"> tag here, then redeploy.
  pinterestVerify: "2c1a2c547f5c8a0e549311ad83132991",

  // Monetag ads (Intesar's decision, 30 Nov 2026): Vignette Banner + In-Page Push only.
  // NO popunders / OnClick, so never paste a MultiTag code here (it bundles them).
  // See docs/MONETAG.md and goal file Monetag_Setup_Guide.md.
  monetag: {
    // Master switch. While false, no ad script renders anywhere and the privacy
    // policy / affiliate disclosure keep saying the site shows no ads.
    enabled: true,
    // Date shown as "Last updated" on the privacy policy and affiliate disclosure while
    // ads are on. Change it to the day you actually switch ads on.
    policyDate: "December 1, 2026",
    // Website verification: paste ONLY the content="..." value of Monetag's
    // <meta name="monetag" content="..."> tag. Renders on every page whenever set,
    // even while enabled is false (Monetag must verify before it gives you zones).
    verifyMeta: "",
    // Paste each zone's FULL code exactly as Monetag shows it, <script> tags included.
    // Use a template literal (backticks) so quotes inside the code don't need escaping.
    vignette: `<script>(function(s){s.dataset.zone='12392343',s.src='https://n6wxm.com/vignette.min.js'})([document.documentElement, document.body].filter(Boolean).pop().appendChild(document.createElement('script')))</script>`,
    inPagePush: `<script>(function(s){s.dataset.zone='12392349',s.src='https://nap5k.com/tag.min.js'})([document.documentElement, document.body].filter(Boolean).pop().appendChild(document.createElement('script')))</script>`,
    // Pages that never show ads. Exact page URLs; an entry ending in * matches
    // everything under that path. A page can also opt out with `ads: false` in its front matter.
    excludePaths: [
      "/press-on-nails/problem-solver/", // keep the Problem Solver ad-free (Intesar, 30 Nov)
      "/press-on-nails/sizing/",         // printable sizing chart
      "/press-on-nails/prep-checklist/", // printable prep checklist
      "/privacy-policy/",
      "/terms/",
      "/affiliate-disclosure/",
      "/editorial-standards/",
      "/how-we-use-ai-images/",
      "/contact/*",                      // contact form + /contact/thanks/
      "/saved/",
      "/404.html",
      "/tools/*",                        // free tools (search helpers, palette matcher, shape quiz) stay ad-free for now (Dec 2026)
      "/search/",
    ],
  },

  // Legacy preview switch: true showed "Sample product" tags. Keep false for launch.
  placeholderMode: false,

  // Small "AI image" chip on thumbnails (cards, tiles). Full captions on heroes
  // and Look Cards are always shown for AI images.
  aiChips: true,

  // Fill in when you create these profiles (leave "" to hide the link).
  social: {
    pinterest: "",
    instagram: "",
  },

  // Header navigation (v2, Dec 2026). `menu` turns an item into a click/hover dropdown:
  //   "nail-ideas" = the mega menu (occasion groups are generated from article front matter,
  //   see the occasionGroups collection in eleventy.config.js); any other value = a simple
  //   list from `menus` below. Shop the Vibe stays held back until real products exist.
  nav: [
    { label: "Nail Ideas", url: "/nail-ideas/", menu: "nail-ideas" },
    { label: "Press-On Hub", url: "/press-on-nails/", menu: "press-ons" },
    { label: "Home & Decor", url: "/home-decor/" },
  ],
  // Right-hand header dropdown: keeps About / Contact / policies one click away (AdSense prep).
  aboutMenu: { label: "About", url: "/about/", menu: "about" },
  menus: {
    "press-ons": [
      { label: "Press-On Hub home", url: "/press-on-nails/" },
      { label: "Problem Solver", url: "/press-on-nails/problem-solver/", text: "Lifting, pop-offs, sore sides" },
      { label: "Sizing guide + printable chart", url: "/press-on-nails/sizing/" },
      { label: "Prep checklist", url: "/press-on-nails/prep-checklist/" },
      { label: "Make press-ons last", url: "/press-on-nails/how-to-make-press-on-nails-last/" },
      { label: "How to choose a set", url: "/press-on-nails/best-press-on-nails/" },
      { label: "Nail shape quiz", url: "/tools/nail-shape-quiz/", text: "Which shape suits your hands?" },
    ],
    about: [
      { label: "About The Tip Sheet", url: "/about/" },
      { label: "Editorial standards", url: "/editorial-standards/" },
      { label: "How we use AI images", url: "/how-we-use-ai-images/" },
      { label: "Contact", url: "/contact/" },
      { label: "Privacy policy", url: "/privacy-policy/" },
      { label: "Affiliate disclosure", url: "/affiliate-disclosure/" },
    ],
  },
  // Free, in-browser tools (Dec 2026). Shown in the Nail Ideas menu, /tools/ and the homepage.
  tools: [
    { label: "Smart search", url: "/search/", text: "Typo-proof search across every look, with filters." },
    { label: "Palette matcher", url: "/tools/palette-matcher/", text: "Upload an outfit or room photo and find nails in the same colors." },
    { label: "Nail shape quiz", url: "/tools/nail-shape-quiz/", text: "Six questions to find the shape that suits your hands." },
  ],

  // Mobile chip row under the logo
  chips: [
    { label: "Nail Ideas", url: "/nail-ideas/" },
    { label: "Press-On Hub", url: "/press-on-nails/" },
    { label: "Fix my press-ons", url: "/press-on-nails/problem-solver/" },
    { label: "Tools", url: "/tools/" },
    { label: "Home & Decor", url: "/home-decor/" },
    { label: "Browse", url: "/browse/" },
  ],

  sections: {
    "nail-ideas": { label: "Nail Ideas", url: "/nail-ideas/" },
    "press-ons": { label: "Press-On Hub", url: "/press-on-nails/" },
    "home-decor": { label: "Home & Decor", url: "/home-decor/" },
  },

  // Homepage: the collection in the editorial hero, and the Complete the Vibe row
  homepage: {
    heroUrl: "/nail-ideas/christmas-nail-ideas/",
    // "New this week" editorial strip (v4). One lead feature + four smaller ones,
    // each with its own image composition and ratio. Edit freely: every url must be a
    // real page or #look anchor (the site checker verifies them).
    // layout: lead | tall | wide | square | landscape
    newThisWeek: [
      { layout: "lead", image: "nw-collage-winter-edit.jpg", label: "The winter edit", title: "Four moods for the cold months", text: "Red cat-eye, gold glitter fade, ballet-pink bows and a milky nude: the looks we keep coming back to this season, from party to Monday.", url: "/nail-ideas/", cta: "Browse all nail ideas" },
      { layout: "tall", image: "xmas-01-stained-glass.jpg", label: "The Christmas edit", title: "Stained glass and 18 more", text: "Jewel-pane stained glass leads our biggest Christmas edit: coquette bows, gingerbread, a camel check and vintage ornaments.", url: "/nail-ideas/christmas-nail-ideas/" },
      { layout: "wide", image: "nye-01-disco-mosaic-two-hands-landscape.jpg", label: "New Year's Eve", title: "Eight looks for one night", text: "Disco chrome, plum fireworks, soft aurora cat-eye and a silver glitter fade.", url: "/nail-ideas/new-years-eve-nails/" },
      { layout: "square", image: "nw-moodboard-marble-gold.jpg", label: "Palette", title: "Nude, marble and a little gold", text: "Quiet neutrals with foil veining: the easy way into metallics.", url: "/browse/colour/nude/" },
      { layout: "landscape", image: "nw-sweater-mug-champagne.jpg", label: "Everyday chrome", title: "Champagne chrome, on a Tuesday", text: "Gold's softer cousin works with knitwear as well as sequins.", url: "/nail-ideas/short-christmas-nail-designs/#short-christmas-champagne-chrome-for-christmas-eve-to-new-ye" },
    ],
    vibe: [
      { title: "Red nails, red ribbon", url: "/nail-ideas/red-christmas-nail-ideas/", image: "hero-red-christmas.jpg", text: "Cherry French tips with tiny bows." },
      { title: "A bed in the same burgundy", url: "/home-decor/small-apartment-hotel-style-decor/#turn-down-bed", image: "rs-01-turndown-coverlet.jpg", text: "A hotel-style turn-down bed for a small rental bedroom." },
      { title: "Plum and gold for midnight", url: "/nail-ideas/new-years-eve-nails/#nye-plum-fireworks", image: "nye-02-plum-fireworks-on-knit-landscape.jpg", text: "Deep plum nails with fine gold fireworks." },
    ],
  },

  // Newsletter stays hidden until Intesar creates an account and approves it.
  newsletter: { enabled: false, action: "" },
};
