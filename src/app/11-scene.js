/* ---------- the scene: describes the day to the village, and puts the buttons over it ---------- */
/* The village itself is a separate script (src/village). If it can't run, the habits show as tiles. */
const still = matchMedia('(prefers-reduced-motion:reduce)'),
  stage = $('stage'),
  lake = $('lake');
let village = null,
  flat = false,
  spotAt = [];

const glow = (c, x, y, r, col, a) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, col + '00');
  c.globalAlpha = a;
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.globalAlpha = 1;
};
/* something special in the sky, on clear evenings and nights */
const special = () => (pal().st && wx() !== 'rain' && wx() !== 'snow' ? skyNo() : '');
/* The moon (and the sun, by day) drifts across the right of the sky, highest halfway through. */
const moonAt = () => {
  const d = new Date(),
    h = d.getHours() + d.getMinutes() / 60,
    t = h >= 5 && h < 19 ? (h - 5) / 14 : ((h + 5) % 24) / 10;
  return [0.56 + 0.27 * t, 0.835 + 0.03 * Math.sin(Math.PI * t)];
};
/* The moon shows how the day felt: a thin crescent for heavy, full for glowing.
   Until a mood is picked it is the real moon for that date. 0 is new, 0.5 is full. */
const MOONLIT = [0.107, 0.32, 0.5, 0.71, 1]; // how much is lit, the same as the five mood buttons
const moonAge = () => {
  const m = day(cur).mood;
  if (m) return Math.acos(1 - 2 * MOONLIT[m - 1]) / 6.2832;
  const at = cur === now() ? Date.now() : dt(cur).getTime() + 75e6;
  return ((((at / 864e5 - 10962.76) / 29.530588) % 1) + 1) % 1;
};
const onHill = () => habits().slice(0, 8);
function scene() {
  const felt = !!day(cur).mood,
    age = moonAge(),
    lit = 0.5 - 0.5 * Math.cos(6.2832 * age);
  lake.dataset.moon = lit.toFixed(3);
  lake.dataset.at = moonAt()[0].toFixed(3);
  if (!village) return;
  village.set({
    sky: sky(),
    season: season(),
    weather: wx(),
    event: special(),
    moon: moonAt(),
    age: special() === 'moonrise' && !felt ? 0.5 : age,
    sunny: !felt && !pal().st,
    rest: day(cur).energy === 'rest',
    creatures: [0, 4, 9]
      .map((i) => (guest() + i) % 13)
      .filter((i) => i !== secret(now().slice(0, 7)))
      .map((i) => ZOO[i].o),
    pad: 122,
    signs: { boat: planSign(), cat: restSign() },
    homes: onHill().map((h, i) => {
      const v = val(h, cur),
        k = kin(h, i);
      return {
        id: h.id,
        name: h.name,
        note: h.kind === 'count' ? v + ' of ' + (h.target || 1) : '',

        kind: k,
        hue: HUE[k],
        on: v > 0,
        full: h.kind === 'count' ? Math.min(1, v / (h.target || 1)) : k ? 0 : v ? 1 : 0.12,
        total: total(h),
      };
    }),
  });
  if (still.matches) requestAnimationFrame(() => village.draw(0, true));
}
/* the village says where each building is on screen; its button goes there */
function placeSpots(s = spotAt) {
  spotAt = s;
  for (const [id, x, y, w, h, sw, sh] of s) {
    const e = stage.querySelector(`[data-spot="${CSS.escape(id)}"]`);
    if (!e) continue;
    e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    for (const [k, v] of Object.entries({ w, h, sw, sh }))
      e.style.setProperty('--' + k, v.toFixed() + 'px');
  }
}
const fetchVillage = () =>
  window.openVillage
    ? Promise.resolve()
    : new Promise((ok, no) => {
        const s = document.createElement('script');
        s.src = document.querySelector('meta[name=village]')?.content;
        s.onload = ok;
        s.onerror = no;
        document.head.append(s);
      });
async function openScene() {
  try {
    await fetchVillage();
    village = window.openVillage(lake, placeSpots);
    stage.classList.add('built');
    // the signs are painted, so they need the handwriting before they can be written
    document.fonts?.load('700 20px Gaegu').then(scene, () => {});
    new ResizeObserver(fitScene).observe(stage);
    fitScene();
  } catch {
    flat = true;
    village = null;
  }
  draw();
}
/* Sharpness comes first. The scene moves slowly, so 30 frames a second is plenty, and a slow phone
   gets fewer frames and an older reflection long before it gets a softer picture. */
const FINEST = Math.min(3, devicePixelRatio || 1),
  SOFTEST = Math.min(2, FINEST),
  MOST = 4.2e6; // pixels in one picture
let sharp = FINEST,
  step = 32,
  late = 0,
  onScreen = true;
function fitScene() {
  const r = stage.getBoundingClientRect();
  if (r.width && village) {
    const fits = Math.sqrt(MOST / (r.width * r.height));
    village.size(Math.round(r.width), Math.round(r.height), Math.max(1, Math.min(sharp, fits)));
    scene();
  }
}
new IntersectionObserver((e) => (onScreen = e.at(-1).isIntersecting)).observe(stage);
let lastT = 0;
function loop(t) {
  requestAnimationFrame(loop);
  if (!village || still.matches || view !== 'home' || document.hidden || !onScreen)
    return (lastT = late = 0);
  const gap = t - lastT;
  if (lastT && gap < step - 4) return;
  village.draw(t / 1000, false);
  if (lastT) {
    late = Math.max(0, late + (gap > step * 1.8 && gap < 600 ? 1 : -0.4));
    if (late > 45) {
      late = 0;
      if (step < 40) {
        step = 48;
        village.ease(4);
      } else if (sharp > SOFTEST) {
        sharp = Math.max(SOFTEST, sharp - 0.5);
        fitScene();
      } else step = Math.min(90, step + 14);
    }
  }
  lastT = t;
}
const release = () => !still.matches && village?.release();
/* a building hops and sends up a lantern when it is lit; the last one sets off all of them */
function cheer(id) {
  if (still.matches || !village) return;
  village.cheer(id);
  const all = onHill();
  if (all.length > 2 && all.every((h) => val(h, cur) > 0)) setTimeout(release, 700);
}
