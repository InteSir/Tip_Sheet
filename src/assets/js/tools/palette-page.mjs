// Page controller for src/pages/tools/palette-matcher.njk (Dec 2026). Loaded as an ES module by the page template.
import { extractPalette, matchLooks } from "/assets/js/tools/palette.mjs";
const root = document.querySelector("[data-pm]");
const $ = (s) => root.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const looksP = fetch("/search-index.json").then((r) => r.json()).then((d) => d.looks);
let palette = [], focus = null;

async function useSrc(src) {
  $("[data-pm-error]").hidden = true;
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  try { await img.decode(); } catch { return fail("That file couldn't be opened as an image. Try a JPG or PNG."); }
  const c = $("[data-pm-canvas]"), scale = Math.min(1, 160 / Math.max(img.naturalWidth, img.naturalHeight));
  c.width = Math.max(1, Math.round(img.naturalWidth * scale)); c.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, c.width, c.height);
  palette = extractPalette(ctx.getImageData(0, 0, c.width, c.height).data, { k: 6 });
  focus = null;
  $("[data-pm-preview]").src = src;
  $("[data-pm-result]").hidden = false;
  drawPalette(); await drawLooks();
  $("[data-pm-result]").scrollIntoView({ behavior: "smooth", block: "start" });
}
const fail = (msg) => { const e = $("[data-pm-error]"); e.textContent = msg; e.hidden = false; };

function drawPalette() {
  $("[data-pm-palette]").innerHTML = palette.map((p, i) => `<button class="pm__chip" type="button" style="background:${p.hex};flex:${Math.max(p.share, 0.06)}" aria-pressed="${focus === p}" data-i="${i}"><span class="visually-hidden">${p.hex}, about ${Math.round(p.share * 100)}% of the photo</span></button>`).join("");
  $("[data-pm-hexes]").innerHTML = palette.map((p) => `<span class="pm__hex"><i style="background:${p.hex}"></i>${p.hex} · ${Math.round(p.share * 100)}%</span>`).join("");
}
async function drawLooks() {
  const looks = await looksP;
  const res = matchLooks(looks, palette, { focus, limit: 12 });
  $("[data-pm-heading]").innerHTML = focus ? `Nails close to <span style="color:${focus.hex}">${focus.hex}</span>` : "Nails in these colors";
  $("[data-pm-looks]").innerHTML = res.map(({ look: l, pct }) => `<a class="pm-look" href="${esc(l.u)}"><img src="${esc(l.i)}" alt="" loading="lazy" width="400" height="500"><span class="pm-look__sw" aria-hidden="true">${l.sw.map((h) => `<i style="background:${esc(h)}"></i>`).join("")}</span><span class="pm-look__t">${esc(l.t)}</span><span class="pm-look__m">${pct}% color closeness · ${esc(l.a.split(":")[0])}</span><span class="pm-look__bar" aria-hidden="true"><i style="width:${pct}%"></i></span></a>`).join("");
}
$("[data-pm-palette]").addEventListener("click", (e) => {
  const b = e.target.closest("[data-i]"); if (!b) return;
  const p = palette[+b.dataset.i]; focus = focus === p ? null : p;
  drawPalette(); drawLooks();
  $(`[data-pm-palette] [data-i="${b.dataset.i}"]`)?.focus();
});
const readFile = (f) => {
  if (!f) return;
  if (!f.type.startsWith("image/") && !/\.(heic|heif|jpe?g|png|webp|gif|avif)$/i.test(f.name)) return fail("Please choose an image file.");
  const url = URL.createObjectURL(f); // a local blob: URL, readable only by this tab
  useSrc(url);
};
$("[data-pm-file]").addEventListener("change", (e) => readFile(e.target.files[0]));
const drop = $("[data-pm-drop]");
["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
["dragleave", "drop"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove("is-over"); }));
drop.addEventListener("drop", (e) => readFile(e.dataTransfer.files[0]));
root.querySelectorAll("[data-pm-sample]").forEach((b) => b.addEventListener("click", () => useSrc(b.dataset.pmSample)));
