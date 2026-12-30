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
let sharp = Math.min(2, devicePixelRatio || 1),
  slow = 0,
  onScreen = true;
function fitScene() {
  const r = stage.getBoundingClientRect();
  if (r.width && village) {
    village.size(Math.round(r.width), Math.round(r.height), sharp);
    scene();
  }
}
new IntersectionObserver((e) => (onScreen = e.at(-1).isIntersecting)).observe(stage);
let lastT = 0,
  resting = false;
function loop(t) {
  requestAnimationFrame(loop);
  if (!village || still.matches || view !== 'home' || document.hidden || !onScreen)
    return (lastT = 0);
  if (slow > 90 && (resting = !resting)) return; // a slow phone gets every other frame
  const gap = lastT ? t - lastT : 16;
  lastT = t;
  village.draw(t / 1000, false);
  // if frames keep arriving late, draw a little less sharply
  slow = Math.max(0, slow + (gap > 30 && gap < 400 ? 2 : -0.5));
  if (slow > 60 && sharp > 1) {
    sharp = Math.max(1, sharp - 0.5);
    slow = 0;
    fitScene();
  }
}
const release = () => !still.matches && village?.release();
/* a building hops and sends up a lantern when it is lit; the last one sets off all of them */
function cheer(id) {
  if (still.matches || !village) return;
  village.cheer(id);
  const all = onHill();
  if (all.length > 2 && all.every((h) => val(h, cur) > 0)) setTimeout(release, 700);
}
