// Build-time search index for the smart search, the palette matcher and the shape quiz
// (Dec 2026). Output: /search-index.json — one record per Look Card and per article/guide,
// plus each Problem Solver problem. Think of it as a static "GET /api/looks" response:
// the browser downloads it once and does all searching/matching locally (nothing is sent anywhere).
const strip = (s) => String(s || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const arr = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);

export default class SearchIndex {
  data() {
    return { permalink: "/search-index.json", eleventyExcludeFromCollections: true };
  }
  async render(data) {
    const looks = [];
    for (const l of data.collections.looks) {
      looks.push({
        type: "look",
        t: l.title,
        u: `${l.articleUrl}#${l.anchor}`,
        a: l.articleTitle,
        i: await this.imgSrc(l.image, 400),
        sh: arr(l.shape), le: arr(l.length), fi: arr(l.finish), co: arr(l.colour), st: arr(l.style), oc: arr(l.occasion),
        tg: this.lookTags(l),
        sw: arr(l.swatches),
        ai: !!(data.images[l.image] || {}).ai && l.aiImage !== false,
        df: l.difficulty || "",
        bf: l.bestFor || "",
        x: strip(l.text).slice(0, 400),
      });
    }
    const pages = [];
    for (const a of data.collections.articles) {
      const d = a.data;
      pages.push({
        type: d.section === "nail-ideas" ? "edit" : d.section === "home-decor" ? "decor" : "guide",
        t: d.title, u: a.url, k: d.kicker || "", x: strip(d.description).slice(0, 300),
        oc: arr(d.occasion), n: (d.looks || []).length,
        i: d.hero ? await this.imgSrc(d.hero, 400) : "",
        q: arr(d.faq).map((f) => f.q).join(" | "),
      });
      for (const p of d.problems || []) {
        pages.push({ type: "fix", t: p.symptom, u: `${a.url}#${p.id}`, k: "Problem Solver", x: strip(p.quickFix).slice(0, 240), q: arr(p.causes).join(" | ") });
      }
    }
    for (const g of data.collections.occasionHubs || []) pages.push({ type: "hub", t: g.hubTitle, u: g.url, k: "Occasion", x: g.intro, oc: [g.slug] });
    const tax = {};
    for (const f of data.taxonomy.facets) tax[f.key] = Object.fromEntries((data.taxonomy[f.key] || []).map((t) => [t.slug, t.label]));
    return JSON.stringify({ v: 1, tax, looks, pages });
  }
}
