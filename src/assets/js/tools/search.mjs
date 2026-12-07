// Smart search (Dec 2026). Runs entirely in the browser on /search-index.json.
// - normalises phrases ("cat eye" -> cateye, "xmas" -> christmas, "new year's eve" -> newyears)
// - expands synonyms ("wine" finds burgundy, "ballerina" finds coffin)
// - forgives typos (edit distance 1 for 5+ letters, 2 for 7+ letters) and prefixes ("alm" -> almond)
// - ranks by field weight (title > tags/filters > article > text) and shows facet chips.
// If nothing matches it falls back to Pagefind (full-text index built by `npm run build`).

const STOP = new Set("a an and the for with of to in on my me i nail nails idea ideas design designs look looks set sets style styles that this".split(" "));
const PHRASES = [
  [/\bcat[\s-]?eyes?\b/g, "cateye"], [/\bnew[\s-]?years?(?:[\s-]?eve)?\b|\bnye\b/g, "newyears"], [/\bx[\s-]?mas\b/g, "christmas"],
  [/\bfrench[\s-]?tips?\b/g, "french"], [/\bmicro[\s-]?french\b/g, "microfrench"], [/\bstained[\s-]?glass\b/g, "stainedglass"],
  [/\bcandy[\s-]?canes?\b/g, "candycane"], [/\bfair[\s-]?isle\b/g, "knit"], [/\bpolka[\s-]?dots?\b/g, "dots"], [/\bgold[\s-]?leaf\b/g, "foil"],
  [/\bsnow[\s-]?globes?\b/g, "snowglobe"], [/\bglazed[\s-]?donut\b/g, "glazed"], [/\bsoft[\s-]?square\b/g, "squoval"], [/\b3[\s-]?d\b/g, "threed"],
  [/\bpress[\s-]?ons?\b/g, "presson"], [/\bhand[\s-]?painted\b/g, "handpainted"], [/\bombr[eé]\b/g, "ombre"], [/\bvalentines?\b/g, "valentine"],
];
// Each row is a group of words that should find each other.
const SYN = [
  ["red", "cherry", "scarlet", "ruby", "crimson", "cranberry"], ["burgundy", "wine", "oxblood", "merlot", "maroon", "bordeaux"],
  ["pink", "blush", "rose", "ballet"], ["nude", "milky", "neutral", "natural", "beige", "sheer"], ["white", "pearl", "ivory", "cream"],
  ["gold", "champagne", "golden"], ["silver", "metallic"], ["black", "noir", "goth", "dark"], ["blue", "navy", "sapphire", "midnight", "teal", "icy"],
  ["purple", "plum", "lavender", "violet", "aubergine"], ["green", "emerald", "pine", "forest", "sage", "olive"],
  ["brown", "mocha", "espresso", "caramel", "chocolate", "coffee", "latte", "camel", "taupe", "cocoa"],
  ["chrome", "mirror", "metallic"], ["cateye", "magnetic"], ["velvet", "velour"], ["glitter", "sparkle", "sparkly", "shimmer", "glittery"],
  ["jelly", "sheer", "glass", "translucent"], ["matte", "matt"], ["glossy", "shiny", "gloss"], ["foil", "leaf"],
  ["coffin", "ballerina"], ["stiletto", "pointy", "pointed"], ["round", "rounded"], ["oval"], ["almond"], ["square"], ["squoval"],
  ["short", "shorties", "tiny", "mini"], ["long", "xl"], ["bow", "bows", "ribbon", "coquette"], ["christmas", "holiday", "festive", "xmasy"],
  ["newyears", "party", "countdown", "midnight"], ["winter", "cozy", "cosy", "snow", "frosty"], ["easy", "simple", "beginner", "quick"],
  ["plaid", "check", "tartan"], ["gems", "rhinestone", "crystal", "jewel", "jewels"], ["dots", "polka"], ["knit", "sweater", "cable"],
  ["ornament", "bauble", "baubles"], ["glue", "adhesive"], ["tabs", "sticky"], ["lifting", "lift", "popping", "pop"], ["sizing", "size", "fit"],
];
const synMap = new Map();
for (const g of SYN) for (const w of g) synMap.set(w, [...new Set([...(synMap.get(w) || []), ...g])]);

export const norm = (s) => {
  let t = String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "");
  for (const [re, rep] of PHRASES) t = t.replace(re, rep);
  return t;
};
export const tokens = (s) => norm(s).split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w));
const stem = (w) => (w.length > 4 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);

// Damerau-Levenshtein (optimal string alignment), capped
function dist(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      rowMin = Math.min(rowMin, d[i][j]);
    }
    if (rowMin > max) return max + 1;
  }
  return d[a.length][b.length];
}

// How well query word q matches index word w (0..1)
function wordScore(q, w, fuzzy = true) {
  if (q === w || stem(q) === stem(w)) return 1;
  if (q.length >= 3 && w.startsWith(q)) return 0.8;
  if (!fuzzy) return 0;
  const max = q.length >= 7 ? 2 : q.length >= 5 ? 1 : 0;
  if (max && dist(q, w, max) <= max) return max === 2 && dist(q, w, 1) > 1 ? 0.55 : 0.7;
  return 0;
}

const WEIGHTS = { t: 6, f: 5, g: 4, a: 2, x: 1 };

export function buildIndex(data) {
  const lbl = (facet, v) => (data.tax[facet] && data.tax[facet][v]) || v;
  const docs = [];
  for (const l of data.looks) {
    const facetText = [...l.sh.map((v) => lbl("shape", v)), ...l.le.map((v) => lbl("length", v)), ...l.fi.map((v) => lbl("finish", v)), ...l.co.map((v) => lbl("colour", v)), ...l.st.map((v) => lbl("style", v)), ...l.oc.map((v) => lbl("occasion", v)), ...l.sh, ...l.fi, ...l.co, ...l.st, ...l.oc].join(" ");
    docs.push({ ...l, f: { t: tokens(l.t), f: tokens(facetText), g: tokens((l.tg || []).join(" ") + " " + l.df), a: tokens(l.a), x: tokens(l.x + " " + l.bf) } });
  }
  for (const p of data.pages) docs.push({ ...p, f: { t: tokens(p.t), f: tokens((p.oc || []).join(" ") + " " + p.k), g: [], a: tokens(p.q || ""), x: tokens(p.x) } });
  for (const d of docs) d.vocab = new Set(Object.values(d.f).flat());
  return { docs, lbl, vocab: [...new Set(docs.flatMap((d) => [...d.vocab]))] };
}

// Returns { results:[{doc,score}], corrections:{typo:fixed}, partial:boolean }
export function search(index, query) {
  const qs = [...new Set(tokens(query))];
  if (!qs.length) return { results: [], corrections: {}, partial: false, words: [] };
  const corrections = {};
  const perWord = qs.map((q) => {
    const alts = new Map([[q, 1]]);
    // a word that exists in the index (or is a known synonym) is taken literally: no fuzzy matching,
    // so "wine" never matches "wide". Unknown words get typo-tolerance.
    alts.fuzzy = !index.vocab.includes(q) && !synMap.has(q);
    for (const s of synMap.get(q) || synMap.get(stem(q)) || []) if (!alts.has(s)) alts.set(s, 0.85);
    // typo-correct the query word against the index vocabulary if it isn't a real word there
    if (!index.vocab.includes(q) && !synMap.has(q)) {
      let best = null, bestD = 9;
      for (const w of index.vocab) { if (w.length < 3) continue; const max = q.length >= 7 ? 2 : q.length >= 5 ? 1 : 0; if (!max) break; const dd = dist(q, w, max); if (dd <= max && dd < bestD) { best = w; bestD = dd; } }
      if (best) { corrections[q] = best; for (const s of [best, ...(synMap.get(best) || [])]) if (!alts.has(s)) alts.set(s, s === best ? 0.9 : 0.75); }
    }
    return alts;
  });
  const scored = [];
  for (const d of index.docs) {
    let total = 0, matched = 0;
    for (const alts of perWord) {
      let best = 0;
      for (const [field, words] of Object.entries(d.f)) {
        const w = WEIGHTS[field];
        for (const iw of words) for (const [a, aw] of alts) { const s = wordScore(a, iw, alts.fuzzy && a === [...alts.keys()][0]) * aw * w; if (s > best) best = s; }
      }
      if (best > 0) { matched++; total += best; }
    }
    if (matched) scored.push({ doc: d, score: total * (matched === perWord.length ? 1 : 0.35 * matched / perWord.length), all: matched === perWord.length });
  }
  const full = scored.filter((s) => s.all);
  const results = (full.length ? full : scored).sort((a, b) => b.score - a.score);
  return { results, corrections, partial: !full.length && results.length > 0, words: qs };
}
