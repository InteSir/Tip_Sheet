// Palette matcher (Dec 2026): photo -> dominant colors -> nail looks in the same colors.
// Pure functions, no network: the photo is drawn to a <canvas> in the browser and read there.
import { rgbToLab, labToRgb, rgbToHex, hexToLab, deltaE } from "./color.mjs";

// k-means++ in Lab space on a downscaled pixel sample. Returns [{hex, lab, share}] sorted by share.
export function extractPalette(pixels, { k = 5, maxSamples = 6000, iterations = 12, seed = 7 } = {}) {
  // pixels: Uint8ClampedArray RGBA
  let rnd = seed; const rand = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
  const pts = [];
  const step = Math.max(1, Math.floor(pixels.length / 4 / maxSamples));
  for (let i = 0; i < pixels.length; i += 4 * step) {
    if (pixels[i + 3] < 128) continue; // skip transparent
    pts.push(rgbToLab([pixels[i], pixels[i + 1], pixels[i + 2]]));
  }
  if (!pts.length) return [];
  k = Math.min(k, pts.length);
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  const centers = [pts[Math.floor(rand() * pts.length)]];
  while (centers.length < k) {
    const dists = pts.map((p) => Math.min(...centers.map((c) => d2(p, c))));
    const sum = dists.reduce((a, b) => a + b, 0);
    let r = rand() * sum, idx = 0;
    while (idx < dists.length - 1 && (r -= dists[idx]) > 0) idx++;
    centers.push(pts[idx]);
  }
  let assign = new Array(pts.length).fill(0);
  for (let it = 0; it < iterations; it++) {
    for (let i = 0; i < pts.length; i++) {
      let best = 0, bd = Infinity;
      for (let c = 0; c < centers.length; c++) { const dd = d2(pts[i], centers[c]); if (dd < bd) { bd = dd; best = c; } }
      assign[i] = best;
    }
    const sums = centers.map(() => [0, 0, 0, 0]);
    pts.forEach((p, i) => { const s = sums[assign[i]]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; });
    sums.forEach((s, c) => { if (s[3]) centers[c] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
  }
  const counts = centers.map(() => 0);
  assign.forEach((a) => counts[a]++);
  let pal = centers.map((lab, c) => ({ lab, share: counts[c] / pts.length }));
  // merge near-duplicates (deltaE < 6)
  pal.sort((a, b) => b.share - a.share);
  const merged = [];
  for (const p of pal) {
    const m = merged.find((x) => deltaE(x.lab, p.lab) < 6);
    if (m) m.share += p.share; else merged.push({ ...p });
  }
  return merged.filter((p) => p.share > 0.02).map((p) => ({ ...p, hex: rgbToHex(labToRgb(p.lab)) }));
}

// Score each look: how close its swatches are to the photo palette, both ways.
// photo -> look: each palette color (weighted by share) finds its nearest swatch;
// look -> photo: each swatch finds its nearest palette color (so a look with one off-palette shade loses points).
export function matchLooks(looks, palette, { focus = null, limit = 12 } = {}) {
  const P = focus ? [focus] : palette;
  const W = focus ? [1] : palette.map((p) => p.share);
  const wsum = W.reduce((a, b) => a + b, 0);
  return looks
    .filter((l) => l.sw && l.sw.length)
    .map((l) => {
      const S = l.sw.map(hexToLab).filter(Boolean);
      const there = P.reduce((acc, p, i) => acc + W[i] * Math.min(...S.map((s) => deltaE(p.lab, s))), 0) / wsum;
      const back = S.reduce((acc, s) => acc + Math.min(...P.map((p) => deltaE(p.lab, s))), 0) / S.length;
      const d = focus ? Math.min(...S.map((s) => deltaE(focus.lab, s))) * 0.7 + back * 0.3 : there * 0.55 + back * 0.45;
      // 0 deltaE -> 100%, 40+ -> 0% (a rough, honest "closeness", not a scientific score)
      return { look: l, d, pct: Math.max(0, Math.round(100 - d * 2.5)) };
    })
    .sort((a, b) => a.d - b.d)
    .slice(0, limit);
}
