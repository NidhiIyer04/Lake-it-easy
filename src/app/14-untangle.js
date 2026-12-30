/* ---------- untangle ---------- */
const tg = () => S.journal._tangle || {},
  FEEL =
    /^(what if|worr|scared|afraid|anxious|i feel|feeling|i['’]?m (so |too |just |really )?(tired|scared|worried|stressed|sad|angry|anxious)|i hate|i miss|why )/i;
function threads(s) {
  const out = [];
  for (const a of s.split(
    /[\n;•]+|[.!?]+(?:\s|$)|\s+(?:and then|then also|but also|and also|also|plus)\s+/i,
  ))
    for (const b of (a || '').split(/,\s*/)) {
      const w = b.split(/\s+and\s+/i);
      let c = [w[0]];
      for (const x of w.slice(1))
        x.trim().split(/\s+/).length > 1 &&
        c.at(-1).trim().split(/\s+/).length > 1 &&
        !FEEL.test(c.at(-1).trim())
          ? c.push(x)
          : (c[c.length - 1] += ' and ' + x);
      out.push(...c);
    }
  return out
    .map((x) =>
      x
        .trim()
        .replace(/^[-*\d.)\s]+/, '')
        .replace(/^((and|but|so|oh|um|then|also|maybe|plus|ok|okay)\s+)+/i, '')
        .replace(
          /^(i\s+)?(really\s+)?(need|have|want|should|must|got|gotta|ought)\s*(to\s+)?(?=\w)/i,
          '',
        )
        .trim(),
    )
    .filter((x) => x.length > 1)
    .map((x) => ({ t: x[0].toUpperCase() + x.slice(1), m: guess(x), f: FEEL.test(x) ? 1 : 0 }))
    .slice(0, 40);
}
const KN = Array.from({ length: 90 }, (_, i) => {
  const a = i / 89,
    b = a * Math.PI * 2;
  return [
    200 + Math.cos(b * 5.3 + 1) * 104 * Math.sin(b * 1.7 + 0.6) + Math.cos(b * 11) * 26,
    104 + Math.sin(b * 4.1) * 74 * Math.cos(b * 2.3) + Math.sin(b * 9 + 2) * 12,
  ];
});
let kt = 0,
  kg = 0;
function knot() {
  const p = KN.map(([x, y], i) => {
    const a = i / 89,
      e = Math.max(0, Math.min(1, kt * 1.35 - 0.35 * Math.abs(a - 0.5) * 2)),
      z = e * e * (3 - 2 * e);
    return [
      (x + (10 + a * 380 - x) * z).toFixed(1),
      (y + (106 + Math.sin(a * 9) * 6 * (1 - kt) - y) * z).toFixed(1),
    ];
  });
  const d_ =
    'M' +
    p[0] +
    p
      .slice(1, -1)
      .map(
        (q, i) =>
          'Q' +
          q +
          ' ' +
          ((+q[0] + +p[i + 2][0]) / 2).toFixed(1) +
          ' ' +
          ((+q[1] + +p[i + 2][1]) / 2).toFixed(1),
      )
      .join('');
  for (const i of ['ka', 'kp', 'kc']) $(i).setAttribute('d', d_);
}
function pull() {
  if (Math.abs(kg - kt) < 0.004) {
    kt = kg;
    return knot();
  }
  kt += (kg - kt) * 0.06;
  knot();
  if (view === 'tangle') requestAnimationFrame(pull);
}
function drawTangle() {
  const g = tg(),
    L = g.p || [],
    n = g.n || 0;
  $('pour').hidden = !!n;
  kg = n ? (n - L.length * 0.85) / n : 0;
  if (still.matches) kt = kg;
  pull();
  const x = L[0],
    nd = x && (x.e || needT(x.t));
  html(
    'pieces',
    !n
      ? ''
      : x
        ? `<p class="hand2" style="margin:0 0 14px">Thread ${n - L.length + 1} of ${n}</p><div style="position:relative;z-index:0">${L.length > 1 ? '<div class="behind"></div>' : ''}<div class="note" data-k="${n - L.length}"><p>${esc(x.t)}</p>${x.f ? '' : `<div class="ndq"><span>Needs</span>${['a little', 'some', 'a lot'].map((t, i) => `<button id="ne${i}" data-a="needs" data-v="${i + 1}" aria-pressed="${nd === i + 1}">${t}</button>`).join('')}</div>`}</div></div><div class="goes">${(x.f
            ? [
                ['j', 'Into my journal'],
                ['t', 'Do something today'],
                ['l', 'Another day'],
                ['x', 'Let it float away'],
              ]
            : [
                ['t', 'Today'],
                ['l', 'Another day'],
                ['j', 'Into my journal'],
                ['x', 'Let it float away'],
              ]
          )
            .map(
              ([w, t]) =>
                `<button id="g${w}" data-a="place" data-v="0" data-w="${w}">${t}</button>`,
            )
            .join(
              '',
            )}</div><button class="link" id="tr" data-a="retangle" style="margin-top:14px">Start over</button>`
        : `<h2>All smooth.</h2><p class="hand2" style="margin:8px 0 20px">What you kept for today is already in your plan, at a time that suits it.</p><a class="go" href="#plan" style="text-decoration:none">See my plan</a><button class="link" id="tr" data-a="retangle" style="margin-top:8px">Untangle something else</button>`,
  );
}
