// Page controller for src/pages/search.njk (Dec 2026). Loaded as an ES module by the page template.
import { buildIndex, search } from "/assets/js/tools/search.mjs";
const root = document.querySelector("[data-ss]");
const input = root.querySelector("[data-ss-input]"), status = root.querySelector("[data-ss-status]");
const out = root.querySelector("[data-ss-results]"), facetsEl = root.querySelector("[data-ss-facets]"), suggest = root.querySelector("[data-ss-suggest]");
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const FACETS = [["fi", "finish", "Finish"], ["sh", "shape", "Shape"], ["le", "length", "Length"], ["co", "colour", "Color"], ["oc", "occasion", "Occasion"]];
const TYPE = { edit: "Nail edit", guide: "Press-on guide", fix: "Problem Solver", decor: "Home & Decor", hub: "Occasion" };
let index, filters = {}, last = { results: [] };

status.textContent = "Loading the look index…";
try { index = buildIndex(await (await fetch("/search-index.json")).json()); status.textContent = ""; }
catch { status.textContent = "Search couldn't load. You can browse by filter instead."; }

function render(q) {
  if (!index) return;
  const r = search(index, q);
  last = r;
  suggest.hidden = !!q.trim();
  if (!q.trim()) { out.innerHTML = ""; facetsEl.hidden = true; status.textContent = ""; return; }
  let looks = r.results.filter((x) => x.doc.type === "look");
  const pages = r.results.filter((x) => x.doc.type !== "look").slice(0, 8);
  // facet chips: counts within the current look results
  const active = Object.entries(filters).filter(([, v]) => v);
  looks = looks.filter((x) => active.every(([k, v]) => (x.doc[k] || []).includes(v)));
  const chips = FACETS.map(([k, facet, label]) => {
    const counts = {};
    looks.forEach((x) => (x.doc[k] || []).forEach((v) => (counts[v] = (counts[v] || 0) + 1)));
    const vals = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8);
    if (vals.length < 2 && !filters[k]) return "";
    return `<div class="ss__facet"><span class="ss__facet-label">${label}</span>${vals.map(([v, n]) => `<button class="chip" type="button" aria-pressed="${filters[k] === v}" data-f="${k}" data-v="${esc(v)}">${esc(index.lbl(facet, v))} <span class="chip__count">${n}</span></button>`).join("")}</div>`;
  }).join("");
  facetsEl.innerHTML = chips; facetsEl.hidden = !chips;
  const fix = Object.entries(r.corrections).map(([a, b]) => `“${esc(a)}” → “${esc(b)}”`).join(", ");
  const total = looks.length + pages.length;
  status.innerHTML = total
    ? `<strong>${looks.length}</strong> look${looks.length === 1 ? "" : "s"}${pages.length ? ` and <strong>${pages.length}</strong> guide${pages.length === 1 ? "" : "s"}` : ""}${r.partial ? " that match some of your words" : ""}.${fix ? ` Searched for ${fix}.` : ""}`
    : `No looks match “${esc(q)}”.${fix ? ` (Also tried ${fix}.)` : ""}`;
  let html = "";
  if (pages.length) html += `<h2 class="ss__h">Edits &amp; guides</h2><div class="ss__guides">${pages.map(({ doc: d }) => `<a class="ss__guide" href="${esc(d.u)}"><span class="ss__guide-k">${esc(TYPE[d.type] || "")}${d.n > 3 ? ` · ${d.n} looks` : ""}</span><span class="ss__guide-t">${esc(d.t)}</span><span class="ss__guide-d">${esc(d.x)}</span></a>`).join("")}</div>`;
  if (looks.length) html += `<h2 class="ss__h">Looks</h2><div class="card-grid card-grid--4">${looks.slice(0, 40).map(({ doc: d }) => `<article class="article-card look-tile"><a class="article-card__link" href="${esc(d.u)}"><span class="media ratio-45"><img src="${esc(d.i)}" alt="" loading="lazy" width="400" height="500">${d.ai ? '<span class="ph-chip" aria-hidden="true">AI image</span>' : ""}</span><p class="kicker">${esc([d.sh[0] && index.lbl("shape", d.sh[0]), d.le[0] && index.lbl("length", d.le[0]), d.fi[0] && index.lbl("finish", d.fi[0])].filter(Boolean).join(" · "))}</p><h3 class="article-card__title">${esc(d.t)}</h3><p class="look-card__from">From: ${esc(d.a)}</p></a></article>`).join("")}</div>`;
  if (!total) html += `<div class="ss__fallback" data-ss-fallback><p>Searching every word on the site…</p></div><p><a class="link-arrow" href="/browse/">Or browse by shape, color and finish</a></p>`;
  out.innerHTML = html;
  if (!total) fullText(q);
}

// Fallback: Pagefind full-text index (built by `npm run build`), loaded only when needed.
async function fullText(q) {
  const box = out.querySelector("[data-ss-fallback]");
  try {
    const pf = await import("/pagefind/pagefind.js");
    const res = await pf.search(q);
    const items = await Promise.all(res.results.slice(0, 6).map((x) => x.data()));
    box.innerHTML = items.length
      ? `<h2 class="ss__h">Pages that mention it</h2><div class="ss__guides">${items.map((d) => `<a class="ss__guide" href="${esc(d.url)}"><span class="ss__guide-t">${esc(d.meta.title)}</span><span class="ss__guide-d">${d.excerpt}</span></a>`).join("")}</div>`
      : "<p>Nothing on the site mentions that yet.</p>";
  } catch { box.innerHTML = ""; }
}

let timer;
const run = (push) => {
  const q = input.value;
  render(q);
  const url = new URL(location); q.trim() ? url.searchParams.set("q", q) : url.searchParams.delete("q");
  history[push ? "pushState" : "replaceState"](null, "", url);
};
input.addEventListener("input", () => { clearTimeout(timer); filters = {}; timer = setTimeout(() => run(false), 140); });
suggest.addEventListener("click", (e) => { const b = e.target.closest("[data-ss-try]"); if (!b) return; input.value = b.dataset.ssTry; filters = {}; run(true); input.focus(); });
facetsEl.addEventListener("click", (e) => {
  const b = e.target.closest("[data-f]"); if (!b) return;
  filters[b.dataset.f] = filters[b.dataset.f] === b.dataset.v ? "" : b.dataset.v;
  render(input.value);
  facetsEl.querySelector(`[data-f="${b.dataset.f}"][data-v="${CSS.escape(b.dataset.v)}"]`)?.focus();
});
const q0 = new URLSearchParams(location.search).get("q") || "";
input.value = q0; render(q0);
if (!q0) input.focus();
