// Page controller for src/pages/tools/nail-shape-quiz.njk (Dec 2026). Loaded as an ES module by the page template.
const SHAPES = { almond: "Almond", oval: "Oval", square: "Square", squoval: "Squoval", coffin: "Coffin", stiletto: "Stiletto", round: "Round" };
// points per answer: [shape scores], why = sentence shown if this answer helped the winning shape
const QUESTIONS = [
  { id: "bed", q: "Look at one nail. Compared with its length, is the nail bed…", help: "Nail bed = the pink part, from cuticle to where the nail lifts off the skin.",
    opts: [
      { t: "Wide", d: "Wider than it is long, or close to it", s: { almond: 3, oval: 3, stiletto: 2, coffin: 1, square: -1, round: 0, squoval: 0 }, why: "Tapered shapes like almond and oval visually slim a wide nail bed; a flat square edge tends to make it look wider." },
      { t: "About average", d: "A bit longer than it is wide", s: { almond: 1, oval: 1, squoval: 1, square: 1, coffin: 1, round: 1, stiletto: 0 }, why: "Average nail beds can carry almost any shape, so your other answers did the deciding." },
      { t: "Long and narrow", d: "Clearly longer than it is wide", s: { square: 3, squoval: 3, round: 1, coffin: 1, almond: 0, oval: 0, stiletto: -1 }, why: "Long, narrow nail beds suit a straight or softly squared edge, which adds width instead of stretching the nail further." } ] },
  { id: "fingers", q: "How would you describe your fingers?",
    opts: [
      { t: "On the short side", s: { almond: 2, oval: 3, stiletto: 1, coffin: 0, square: -1, squoval: 0, round: 0 }, why: "Oval and almond tips lengthen the look of shorter fingers." },
      { t: "Average", s: { almond: 1, oval: 1, squoval: 1, square: 1, coffin: 1, round: 1, stiletto: 0 }, why: "" },
      { t: "Long and slim", s: { square: 2, squoval: 2, coffin: 2, round: 1, almond: 1, oval: 0, stiletto: 1 }, why: "Long fingers balance a squarer edge or a coffin tip nicely without looking stubby." } ] },
  { id: "hands", q: "What do your hands do most days?",
    opts: [
      { t: "Lots of typing or phone use", s: { squoval: 3, round: 2, oval: 1, square: 1, almond: 0, coffin: -1, stiletto: -2 }, why: "Squoval and round tips have no sharp corners to catch on keys or screens, and they're the least likely to snap." },
      { t: "Hands-on work", d: "Cooking, childcare, gym, healthcare, crafts", s: { round: 3, squoval: 3, oval: 1, square: 0, almond: -1, coffin: -2, stiletto: -3 }, why: "Short round or squoval nails are the most practical for hands-on days and easiest to keep clean." },
      { t: "Fairly light", d: "Desk work, nothing rough", s: { almond: 1, oval: 1, coffin: 1, stiletto: 1, square: 1, squoval: 0, round: 0 }, why: "Light daily use means longer, more dramatic shapes are realistic for you." } ] },
  { id: "length", q: "What length do you want to wear?",
    opts: [
      { t: "Short", d: "Barely past the fingertip", s: { squoval: 3, round: 3, oval: 1, square: 1, almond: 0, coffin: -2, stiletto: -3 }, why: "Squoval and round are the shapes that look most finished at short length; coffin and stiletto need length to work." },
      { t: "Medium", s: { almond: 3, oval: 2, square: 1, squoval: 1, coffin: 1, round: 0, stiletto: 0 }, why: "Medium is almond's sweet spot: enough length for the taper without feeling long." },
      { t: "Long", s: { coffin: 3, stiletto: 3, almond: 2, square: 1, oval: 1, squoval: -1, round: -2 }, why: "Long nails show off coffin and stiletto, the two shapes that only really work with length." } ] },
  { id: "vibe", q: "Which vibe sounds most like you?",
    opts: [
      { t: "Natural and polished", d: "Looks like your own nails, just better", s: { oval: 3, squoval: 2, round: 2, almond: 1, square: 0, coffin: -1, stiletto: -2 }, why: "Oval and squoval are the closest to a natural nail, so they read polished rather than done-up." },
      { t: "Soft and romantic", d: "French tips, bows, milky pinks", s: { almond: 3, oval: 2, round: 1, coffin: 0, squoval: 0, square: -1, stiletto: 0 }, why: "Almond is the go-to shape for soft French tips and delicate art: the curve hides an uneven smile line." },
      { t: "Bold and dramatic", d: "Chrome, cat-eye, statement art", s: { stiletto: 3, coffin: 3, almond: 1, square: 1, oval: 0, squoval: -1, round: -1 }, why: "Coffin and stiletto give nail art the most canvas and catch a cat-eye line best." },
      { t: "Clean and modern", d: "Sharp lines, minimal color", s: { square: 3, squoval: 2, coffin: 1, almond: 0, oval: 0, round: 0, stiletto: 0 }, why: "A crisp square edge is the cleanest, most graphic look, great for minimal sets and bold French tips." } ] },
  { id: "exp", q: "How much press-on experience do you have?",
    opts: [
      { t: "First set ever", s: { almond: 2, oval: 2, squoval: 2, round: 1, square: 0, coffin: -1, stiletto: -2 }, why: "For a first set, almond, oval and squoval are forgiving to size and less likely to pop off at the corners." },
      { t: "A few sets", s: { almond: 1, oval: 1, squoval: 1, square: 1, coffin: 1, round: 1, stiletto: 0 }, why: "" },
      { t: "I'm a pro", s: { coffin: 1, stiletto: 1, square: 1, almond: 0, oval: 0, squoval: 0, round: 0 }, why: "With experience, the trickier long shapes are fair game." } ] },
];
const root = document.querySelector("[data-quiz]");
const $ = (s) => root.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const answers = new Array(QUESTIONS.length).fill(null);
let step = 0;
const looksP = fetch("/search-index.json").then((r) => r.json()).then((d) => d.looks).catch(() => []);

function show() {
  const Q = QUESTIONS[step];
  $("[data-quiz-count]").textContent = `Question ${step + 1} of ${QUESTIONS.length}`;
  $("[data-quiz-bar]").style.width = `${(step / QUESTIONS.length) * 100}%`;
  $("[data-quiz-q]").innerHTML = `<fieldset class="quiz__q"><legend>${esc(Q.q)}</legend>${Q.help ? `<p class="quiz__help">${esc(Q.help)}</p>` : ""}<div class="quiz__opts">${Q.opts.map((o, i) => `<div class="quiz__opt"><input type="radio" name="q-${Q.id}" id="q-${Q.id}-${i}" value="${i}"${answers[step] === i ? " checked" : ""}><label for="q-${Q.id}-${i}">${esc(o.t)}${o.d ? `<small>${esc(o.d)}</small>` : ""}</label></div>`).join("")}</div></fieldset>`;
  $("[data-quiz-back]").hidden = step === 0;
  $("[data-quiz-next]").disabled = answers[step] === null;
  $("[data-quiz-next]").textContent = step === QUESTIONS.length - 1 ? "See my shape" : "Next";
  $("[data-quiz-q] legend").setAttribute("tabindex", "-1");
}
$("[data-quiz-q]").addEventListener("change", (e) => { answers[step] = +e.target.value; $("[data-quiz-next]").disabled = false; });
$("[data-quiz-next]").addEventListener("click", () => { if (answers[step] === null) return; if (step < QUESTIONS.length - 1) { step++; show(); $("[data-quiz-q] legend").focus(); } else result(); });
$("[data-quiz-back]").addEventListener("click", () => { if (step > 0) { step--; show(); $("[data-quiz-q] legend").focus(); } });

async function result() {
  const score = Object.fromEntries(Object.keys(SHAPES).map((k) => [k, 0]));
  QUESTIONS.forEach((Q, i) => { const o = Q.opts[answers[i]]; for (const [k, v] of Object.entries(o.s)) score[k] += v; });
  const ranked = Object.entries(score).sort((a, b) => b[1] - a[1]);
  const [win, runner] = [ranked[0][0], ranked[1][0]];
  const why = QUESTIONS.map((Q, i) => Q.opts[answers[i]]).filter((o) => o.why && o.s[win] >= 2).sort((a, b) => b.s[win] - a.s[win]).slice(0, 4).map((o) => o.why);
  const caution = QUESTIONS.map((Q, i) => Q.opts[answers[i]]).filter((o) => o.s[win] < 0).map((o) => o.t.toLowerCase());
  const close = ranked[0][1] - ranked[1][1] <= 1;
  const looks = (await looksP).filter((l) => (l.sh || []).includes(win)).slice(0, 3);
  $("[data-quiz-stage]").hidden = true;
  const r = $("[data-quiz-result]");
  r.hidden = false;
  r.innerHTML = `<p class="label">Your best-fit shape</p><p class="quiz__shape">${SHAPES[win]}</p>
    <p><strong>Why:</strong></p><ul class="quiz__why">${(why.length ? why : ["It scored best across your answers overall, without one answer deciding it."]).map((w) => `<li>${esc(w)}</li>`).join("")}</ul>
    ${caution.length ? `<p class="quiz__runner"><strong>One thing to watch:</strong> you answered “${esc(caution[0])}”, which doesn't favor ${SHAPES[win].toLowerCase()} on its own. If that matters most to you, try ${SHAPES[runner].toLowerCase()} instead.</p>` : ""}
    <p class="quiz__runner"><strong>${close ? "Almost a tie" : "Runner-up"}:</strong> ${SHAPES[runner]}. ${close ? "Your answers were split, so try both and keep the one you like wearing." : "Worth a try if you want a change."}</p>
    <div class="btn-row"><a class="btn" href="/browse/shape/${win}/">See ${SHAPES[win].toLowerCase()} looks</a><a class="btn btn--outline" href="/press-on-nails/sizing/">Sizing guide</a><button class="btn btn--outline" type="button" data-quiz-restart>Start again</button></div>
    ${looks.length ? `<div class="quiz__looks"><p class="label">${SHAPES[win]} looks to try</p><div class="card-grid card-grid--3">${looks.map((l) => `<article class="article-card look-tile"><a class="article-card__link" href="${esc(l.u)}"><span class="media ratio-45"><img src="${esc(l.i)}" alt="" loading="lazy" width="400" height="500">${l.ai ? '<span class="ph-chip" aria-hidden="true">AI image</span>' : ""}</span><h3 class="article-card__title">${esc(l.t)}</h3><p class="look-card__from">From: ${esc(l.a)}</p></a></article>`).join("")}</div></div>` : ""}`;
  r.focus();
  r.querySelector("[data-quiz-restart]").addEventListener("click", () => { answers.fill(null); step = 0; r.hidden = true; $("[data-quiz-stage]").hidden = false; show(); $("[data-quiz-q] legend").focus(); });
}
$("[data-quiz-stage]").hidden = false; show();
