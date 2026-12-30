/* ---------- plan what's left ---------- */
const MINS = {
    study: [15, 5],
    move: [10, 2],
    read: [15, 5],
    care: [10, 3],
    make: [20, 5],
    people: [10, 3],
    nails: [0, 0],
    water: [0, 0],
  },
  mins = (h) =>
    h.kind === 'count'
      ? [0, 0]
      : [h.mins ?? MINS[h.id]?.[0] ?? 15, h.tmins ?? MINS[h.id]?.[1] ?? 5];
const PRI = { study: 2, people: 3, move: 4, care: 5, read: 6, make: 7 };
const clock = (m) => {
    m = ((Math.round(m) % 1440) + 1440) % 1440;
    const h = Math.floor(m / 60);
    return (h % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + (h < 12 ? ' am' : ' pm');
  },
  len = (m) =>
    m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
const nowM = () => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  },
  up5 = (m) => Math.ceil(m / 5) * 5;
let drag = null;
const span_ = () => {
  const d = day(now()).plan || {},
    n = Math.max(300, Math.min(1495, up5(nowM())));
  let f = Math.max(n, d.from || 0),
    t = d.to ?? set().bed ?? 1365;
  if (drag) {
    f = drag.f;
    t = drag.t;
  }
  return [f, Math.max(t, f)];
};
const mine = () =>
    vals(
      S.tasks,
      (a, b) => (b.must ? 1 : 0) - (a.must ? 1 : 0) || (a.at || 0) - (b.at || 0),
    ).filter((t) => t.kind !== 'busy' && !t.done),
  dueNow = () => mine().filter((t) => t.date && t.date <= now()),
  later = () => mine().filter((t) => !t.date);
const busy_ = () => {
  const T = now(),
    w = dt(T).getDay();
  return vals(S.tasks, (a, b) => a.from - b.from).filter(
    (t) =>
      t.kind === 'busy' &&
      (t.date === T || (t.rep === 'week' && w > 0 && w < 6) || t.rep === 'all'),
  );
};
/* ---------- energy ---------- */
const DAYC = [
    [300, 1.5],
    [420, 2.2],
    [570, 3.1],
    [660, 3.5],
    [780, 2.8],
    [870, 2.3],
    [1020, 2.9],
    [1140, 2.6],
    [1260, 2.1],
    [1380, 1.4],
    [1500, 1],
  ],
  lerpT = (T_, m) => {
    if (m <= T_[0][0]) return T_[0][1];
    for (let i = 1; i < T_.length; i++)
      if (m <= T_[i][0]) {
        const [a, x] = T_[i - 1],
          [b, y] = T_[i],
          z = (m - a) / (b - a),
          q = z * z * (3 - 2 * z);
        return typeof x === 'string' ? mix(x, y, z) : x + (y - x) * q;
      }
    return T_.at(-1)[1];
  };
const LV = ['Drained', 'Low', 'Steady', 'Bright'],
  level = () => day(now()).plan?.en || (nowM() >= 1080 && dt(now()).getDay() % 6 ? 2 : 3);
const energy = (rest) => {
  const p = day(now()).plan || {},
    lv = level(),
    m0 = p.en ? Math.min(p.ea ?? nowM(), nowM()) : nowM(),
    off = lv - lerpT(DAYC, m0),
    B = busy_().filter((b) => b.to - b.from >= 180);
  return (m) => {
    let e = lerpT(DAYC, m) + off * Math.exp(-Math.max(0, m - m0) / 260);
    if (!p.en) for (const b of B) if (m >= b.to) e -= 0.5 * Math.exp(-(m - b.to) / 100);
    if (rest && m >= rest[1]) e += 0.55 * Math.exp(-(m - rest[1]) / 150);
    return Math.max(0.8, Math.min(4, e));
  };
};
const NEED = { study: 3, make: 2, move: 2, people: 1, care: 1, read: 1 },
  needH = (h) => h.need || NEED[h.id] || 2,
  needT = (t) =>
    /\b(study|write|report|prepare|practi[sc]e|project|build|design|interview|learn|code|fix|solve|apply)\b/i.test(
      t,
    )
      ? 3
      : /\b(call|text|message|buy|order|pay|book|water|fold|send)\b/i.test(t)
        ? 1
        : 2;
/* Everything goes in small first and grows if there is room and light for it. Each thing then looks for the moment whose energy suits it. */
function fit(f, t) {
  const T = now(),
    B = busy_().filter((b) => b.to > f && b.from < t),
    gaps = [],
    lv = level(),
    sk = day(T).plan?.skip || [];
  let c = f;
  for (const b of B) {
    if (b.from > c) gaps.push([c, Math.min(b.from, t)]);
    c = Math.max(c, b.to);
  }
  if (c < t) gaps.push([c, t]);
  const free = gaps.reduce((a, g) => a + g[1] - g[0], 0);
  let seg = gaps.map((g) => [...g]),
    R_ = [],
    rest_ = null;
  const items = [],
    out = [];
  for (const k of dueNow())
    items.push({
      id: k.id,
      ty: 'task',
      n: k.text,
      a: k.min || 15,
      b: Math.min(k.min || 15, k.must ? k.min || 15 : 10),
      p: k.must ? 0 : 1,
      nd: k.need || needT(k.text),
      must: k.must,
      by:
        /\b(bank|doctor|dentist|clinic|hospital|shop|store|salon|office|service|support|school|college)\b/i.test(
          k.text,
        ) && /\b(call|visit|go|ring|phone|book|ask)\b/i.test(k.text)
          ? 1080
          : /\b(call|ring|phone)\b/i.test(k.text)
            ? 1290
            : 0,
      sub: k.must ? 'must happen' : '',
      tiny: 'just make a start',
    });
  for (const [i, h] of habits().entries()) {
    const [a, b] = mins(h);
    if (a && !(val(h, T) > 0))
      items.push({
        id: h.id,
        ty: 'hab',
        n: h.name,
        k: kin(h, i),
        a,
        b,
        p: PRI[h.id] ?? 6,
        nd: needH(h),
        by: h.id === 'people' ? 1320 : 0,
        sub: h.how || '',
        tiny: h.tiny || 'a small version',
      });
  }
  for (let i = items.length; i--;)
    if (sk.includes(items[i].id)) out.push({ ...items.splice(i, 1)[0], why: 'skip' });
  const rl = lv === 1 && free >= 60 ? 30 : lv === 2 && free >= 75 ? 15 : 0;
  if (rl && items.length && !sk.includes('_rest')) {
    const g = seg.find((g) => g[1] - g[0] >= rl + 10);
    if (g) {
      rest_ = [g[0], g[0] + rl];
      g[0] = up5(g[0] + rl);
      R_.push({ id: '_rest', ty: 'rest', n: 'Land first', s: rest_[0], e: rest_[1], m: rl });
    }
  }
  const E_ = energy(rest_),
    gapAfter = (m) => (m >= 20 ? 10 : 5),
    room = (free - (rest_ ? rl : 0)) * (free > 60 ? [0, 0.55, 0.75, 0.92, 0.95][lv] : 1);
  let used = 0,
    inn = [];
  items.sort((x, y) => x.p - y.p);
  for (const x of items) {
    if (x.by && f + x.b > x.by) {
      out.push({ ...x, why: 'late' });
      continue;
    }
    if (lv === 1 && x.nd === 3 && x.ty === 'task' && !x.must) {
      out.push({ ...x, why: 'light' });
      continue;
    }
    if (used + x.b <= room) {
      used += x.b + gapAfter(x.b);
      inn.push({ ...x, m: x.b, small: x.b < x.a });
    } else out.push(x);
  }
  for (const x of inn) {
    const g = x.a - x.b + gapAfter(x.a) - gapAfter(x.b);
    if (x.small && used + g <= room && (x.must || x.nd <= [0, 1, 2, 3, 3][lv])) {
      used += g;
      x.m = x.a;
      x.small = false;
    }
  }
  const o = offer();
  if (
    o &&
    lv > 2 &&
    !out.some((x) => !x.why) &&
    used + 20 <= room &&
    !sk.includes('step') &&
    !goals().some((g) => g.steps?.some((s) => s.on === T))
  ) {
    used += 30;
    inn.push({
      id: 'step',
      ty: 'step',
      n: o[0].steps[o[1]].t,
      a: 20,
      b: 20,
      m: 20,
      p: 9,
      nd: 2,
      sub: o[0].title,
    });
  }
  inn.sort((x, y) => y.nd - x.nd || x.p - y.p);
  const span = Math.max(1, t - f),
    want = [0, 1.2, 2.1, 3];
  for (const x of inn) {
    let ok = false;
    for (const m of x.small || x.a === x.b ? [x.m] : [x.m, x.b]) {
      let best = null;
      seg.forEach((g, gi) => {
        for (let s = up5(g[0]); s + m <= Math.min(g[1], x.by || 9999); s += 5) {
          const e = (E_(s) + E_(s + m)) / 2,
            z = (s - f) / span,
            cost =
              Math.max(0, want[x.nd] - e) * 3 +
              (x.nd === 3 ? 0 : Math.max(0, e - want[x.nd]) * 0.8) +
              z * (x.must ? 3 : x.nd === 3 ? 1.8 : x.ty === 'task' ? 1.1 : x.nd === 1 ? 0.1 : 1.1) -
              (x.id === 'read' || x.id === 'care' ? z * 1.2 : 0) +
              (s - g[0] > 0 && s - g[0] < 15 ? 0.12 : 0);
          if (!best || cost < best.cost - 1e-6) best = { cost, s, gi };
        }
      });
      if (best) {
        const g = seg[best.gi],
          e = best.s + m;
        R_.push({ ...x, m, small: m < x.a, s: best.s, e });
        seg.splice(best.gi, 1, [g[0], best.s - 5], [e + gapAfter(m), g[1]]);
        seg = seg.filter((q) => q[1] - q[0] > 1);
        ok = true;
        break;
      }
    }
    if (!ok) out.push(x.by ? { ...x, why: 'late' } : x);
  }
  return {
    R: [
      ...R_,
      ...B.map((b) => ({
        id: b.id,
        ty: 'busy',
        n: b.text,
        s: Math.max(f, b.from),
        e: Math.min(t, b.to),
        re: b.to,
      })),
    ].sort((x, y) => x.s - y.s),
    out,
    cap: free,
    n: R_.filter((x) => x.ty !== 'rest').length,
    small: R_.filter((x) => x.small).length,
    E: E_,
    lv,
  };
}
const subOf = (x) => {
  const s = (x.small ? x.tiny : x.sub) || '';
  return (/\d+ min/.test(s) ? esc(s) : (s ? esc(s) + ', ' : '') + len(x.m)).replace(/^./, (c) =>
    c.toUpperCase(),
  );
};
const range = () => {
    const n = Math.max(300, Math.min(1380, nowM()));
    return [Math.max(300, Math.floor((n - 25) / 30) * 30), 1500];
  },
  SKY_ = [
    [300, '#3f6f78'],
    [390, '#e9b48f'],
    [480, '#c9dccb'],
    [720, '#9fcac8'],
    [960, '#cfdcc0'],
    [1080, '#efb27f'],
    [1140, '#b98587'],
    [1200, '#4b7480'],
    [1290, '#1f4c58'],
    [1500, '#0f2d38'],
  ];
const lampS = (s, c = '#f6a765') =>
  `<path d="M${-9 * s} ${12 * s}C${-19 * s} ${-6 * s} ${-12 * s} ${-20 * s} 0 ${-20 * s}S${19 * s} ${-6 * s} ${9 * s} ${12 * s}z" fill="${c}"/><ellipse cy="${4 * s}" rx="${7 * s}" ry="${9 * s}" fill="#fff0c8"/><path d="M${-8 * s} ${12 * s}H${8 * s}V${15 * s}H${-8 * s}z" fill="#8a4a3e"/>`;
function drawHill(P, f, t) {
  const w = $('band').clientWidth || 390,
    h = 290,
    [lo, hi] = range(),
    X = (m) => ((m - lo) / (hi - lo)) * w,
    Y = (m) => 248 - ((P.E(m) - 0.8) / 3.2) * 118,
    L = [];
  for (let m = lo; m <= hi; m += 10) L.push(X(m).toFixed(1) + ' ' + Y(m).toFixed(1));
  const line = 'M' + L.join('L'),
    st = [0, 0.2, 0.4, 0.6, 0.8, 1]
      .map((q) => `<stop offset="${q}" stop-color="${lerpT(SKY_, lo + (hi - lo) * q)}"/>`)
      .join('');
  let s = `<defs><linearGradient id="hs">${st}</linearGradient><linearGradient id="hd" x2="0" y2="1"><stop stop-color="#12333c" stop-opacity=".5"/><stop offset=".45" stop-color="#12333c" stop-opacity="0"/></linearGradient><linearGradient id="hh" x2="0" y2="1"><stop stop-color="#5f9a8c"/><stop offset="1" stop-color="#1c4a55"/></linearGradient><pattern id="hx" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V9" stroke="#0d2831" stroke-width="5" opacity=".45"/></pattern><radialGradient id="hg"><stop stop-color="#ffd38f" stop-opacity=".75"/><stop offset="1" stop-color="#ffd38f" stop-opacity="0"/></radialGradient><clipPath id="hc"><path d="${line}V${h}H0Z"/></clipPath></defs><rect width="${w}" height="${h}" fill="url(#hs)"/><rect width="${w}" height="${h}" fill="url(#hd)"/>`;
  for (let i = 0; i < 60; i++) {
    const m = lo + hash('ps' + i) * (hi - lo),
      a = Math.max(0, Math.min(1, (m - 1150) / 110));
    if (a)
      s += `<circle cx="${X(m).toFixed(1)}" cy="${(hash('pt' + i) * 170).toFixed(1)}" r="${(0.6 + hash('pu' + i)).toFixed(1)}" fill="#fff6dc" opacity="${(a * 0.8).toFixed(2)}"/>`;
  }
  s += `<path d="M0 ${h}V190Q${w * 0.2} 128 ${w * 0.42} 176T${w * 0.8} 160T${w} 182V${h}Z" fill="#23525c" opacity=".45"/><path d="${line}V${h}H0Z" fill="url(#hh)"/><g clip-path="url(#hc)"><rect x="0" y="0" width="${X(f)}" height="${h}" fill="#0d2831" opacity=".42"/><rect x="${X(t)}" y="0" width="${Math.max(0, w - X(t))}" height="${h}" fill="#0d2831" opacity=".42"/>${P.R.filter(
    (x) => x.ty === 'busy',
  )
    .map(
      (x) => `<rect x="${X(x.s)}" y="0" width="${X(x.e) - X(x.s)}" height="${h}" fill="url(#hx)"/>`,
    )
    .join('')}${P.R.filter((x) => x.ty === 'rest')
    .map(
      (x) =>
        `<rect x="${X(x.s)}" y="0" width="${X(x.e) - X(x.s)}" height="${h}" fill="#f7dca4" opacity=".28"/>`,
    )
    .join(
      '',
    )}</g><path d="${line}" fill="none" stroke="#fff3dc" stroke-width="3.500" stroke-linejoin="round"/>`;
  let lx = -99,
    tr = 0;
  for (const x of P.R.filter((x) => x.ty !== 'busy' && x.ty !== 'rest')) {
    const m = (x.s + x.e) / 2,
      a = X(m),
      y = Y(m),
      z = [0, 0.62, 0.8, 1][x.nd];
    tr = a - lx < 30 ? (tr + 1) % 3 : 0;
    lx = a;
    const q = Math.max(104, y - 34 - tr * 32);
    s += `<path d="M${a} ${q + 12 * z}V${y}" stroke="#fff3dc" stroke-width="1.200" opacity=".8"/><circle cx="${a}" cy="${q}" r="${30 * z}" fill="url(#hg)"/><g transform="translate(${a} ${q})">${lampS(z)}</g>`;
  }
  const stp = hi - lo > 720 ? 180 : hi - lo > 420 ? 120 : 60;
  for (let m = Math.ceil((lo + 15) / stp) * stp; m < hi - 10; m += stp)
    if (X(m) > 22 && X(m) < w - 24)
      s += `<text x="${X(m)}" y="279" text-anchor="middle" font-family="Gaegu,cursive" font-weight="700" font-size="18" fill="#fff3dc">${m % 1440 === 0 ? '12 am' : m === 720 ? 'noon' : clock(m).replace(':00', '')}</text>`;
  const e = $('hill');
  e.setAttribute('viewBox', `0 0 ${w} ${h}`);
  e.innerHTML = s;
  $('hf').style.left = X(f) + 'px';
  $('hf').style.top = Y(f) + 'px';
  $('ht').style.left = X(t) + 'px';
  $('ht').style.top = Y(t) + 'px';
  $('ht').style.zIndex = X(t) - X(f) < 40 ? 3 : 2;
  $('band').style.setProperty('--c', lo < 1050 ? '#12333c' : '#fff3dc');
  $('hill').querySelector('#hd').innerHTML =
    lo < 1050
      ? '<stop stop-color="#fff6e0" stop-opacity=".55"/><stop offset=".5" stop-color="#fff6e0" stop-opacity="0"/>'
      : '<stop stop-color="#12333c" stop-opacity=".5"/><stop offset=".45" stop-color="#12333c" stop-opacity="0"/>';
}
const needI = (n) =>
    `<span class="need" role="img" aria-label="needs ${['', 'little', 'some', 'a lot of'][n]} energy">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`,
  icoS = (k) => hut(k, true).replaceAll('#ffdb98', '#f0a94f').replaceAll('#efe2c4', '#d9c39a');
const glyphT = (n) =>
    `<svg viewBox="-26 -30 52 56" aria-hidden="true">${lampS([0, 0.8, 1, 1.2][n])}</svg>`,
  cupS =
    '<svg viewBox="0 0 100 100" aria-hidden="true">' +
    '<path d="M24 34h46l-5 48H29z" fill="#d99a62"/><path d="M22 26h50v10H22z" fill="#fff3dc"/><path d="M38 18q-6-6 0-12M52 18q-6-6 0-12" fill="none" stroke="#8fb0a8" stroke-width="5" stroke-linecap="round"/></svg>';
const wh = (m) => clock(m).replace(' ', '<br>');
function drawPlan() {
  const [f, t] = span_(),
    P = fit(f, t),
    T = now();
  if (!$('me').innerHTML) $('me').innerHTML = STK.lake.boat;
  $('ph').textContent = nowM() < 720 ? 'Today' : nowM() < 1020 ? 'This afternoon' : 'Tonight';
  drawHill(P, f, t);
  for (const [i, v] of [
    ['hf', f],
    ['ht', t],
  ]) {
    $(i).setAttribute('aria-valuenow', v);
    $(i).setAttribute('aria-valuetext', clock(v));
  }
  html(
    'lamps',
    LV.map(
      (n, i) =>
        `<button id="lv${i}" data-a="light" data-v="${i + 1}" aria-pressed="${P.lv === i + 1}"><svg viewBox="-30 -34 60 66" aria-hidden="true">${i ? `<circle r="${14 + i * 5}" fill="#ffc978" opacity="${0.15 + i * 0.15}"/>` : ''}${lampS(0.95 + i * 0.12, ['#a9a693', '#d9a77a', '#f6a765', '#ff9d4d'][i]).replace('#fff0c8', ['#c4c0ab', '#f0d9ae', '#fff0c8', '#fffbe6'][i])}</svg><span>${n}</span></button>`,
    ).join(''),
  );
  const wt = P.out.length;
  $('sum').textContent =
    P.cap < 5
      ? nowM() >= (day(T).plan?.to ?? set().bed ?? 1365)
        ? "It's past your stopping time. Rest counts too. Slide the moon if you want a little longer."
        : 'No free time between those two. Slide them apart, or call it a night.'
      : !P.n
        ? wt
          ? "Nothing big tonight, and that's fine."
          : 'Nothing left to do. Enjoy it.'
        : `${len(P.cap)} free, until ${clock(t)}. ${P.n === 1 ? 'One thing fits' : cap(['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][P.n] || String(P.n)) + ' things fit'}${P.small ? (P.small === P.n ? ', kept small' : ', ' + P.small + ' kept small') : ''}. ${[, 'Be gentle with yourself.', 'Slow start, then a little.', 'A good, even pace.', 'Use the bright part well.'][P.lv]}`;
  const W_ = P.R.filter((x) => x.ty !== 'busy' && x.ty !== 'rest'),
    last = W_.map((x) => x.nd > 1).lastIndexOf(true);
  let k = -1,
    ph = '';
  html(
    'slots',
    P.R.map((x) => {
      let h = '';
      if (x.ty === 'rest') h = '<span class="tag r">First, land</span>';
      else if (x.ty !== 'busy') {
        k++;
        const p =
          k <= last
            ? P.lv > 2
              ? 'While the light is good'
              : 'A little at a time'
            : 'Winding down';
        if (p !== ph) {
          ph = p;
          h = `<span class="tag ${p === 'Winding down' ? 'b' : ''}">${p}</span>`;
        }
      }
      const w = `<span class="wh">${wh(x.s)}</span>`;
      if (x.ty === 'rest')
        return `${h}<div class="it">${w}<div class="do">${cupS}<span><b>Do nothing for ${x.m} minutes</b><small>Tea, shower, music. It counts.</small></span></div><button class="x" id="sk-_rest" data-a="skipit" data-v="_rest" aria-label="Skip the rest">skip</button></div>`;
      if (x.ty === 'busy')
        return `<div class="it" style="opacity:.75">${w}<button class="do" id="z-${esc(x.id)}" data-a="busy" data-v="${esc(x.id)}"><span><b>${esc(x.n)}</b><small>until ${clock(x.re)}</small></span></button></div>`;
      return `${h}<div class="it">${w}<button class="do" id="z-${esc(x.id)}" data-a="tickplan" data-v="${esc(x.id)}" data-t="${x.ty}">${x.ty === 'hab' ? icoS(x.k) : glyphT(x.nd)}<span><b>${esc(x.n)}</b><small>${subOf(x)} ${needI(x.nd)}</small></span></button><button class="x" id="sk-${esc(x.id)}" data-a="skipit" data-v="${esc(x.id)}" aria-label="Skip ${esc(x.n)}">skip</button></div>`;
    }).join('') +
      (W_.length
        ? '<p class="hand2" style="margin-top:14px">Tap a thing when it\'s done.</p>'
        : ''),
  );
  const L = later(),
    dn = vals(S.tasks, () => 0).filter((q) => q.done === T);
  html(
    'rest2',
    (wt
      ? `<div class="part"><h2>These can wait</h2>${rows(P.out.map((x) => [esc(x.n) + sub(x.why === 'light' ? 'Better when you have more light' : x.why === 'late' ? 'Better earlier in the day' : x.why === 'skip' ? 'You set this aside' : len(x.a)), x.why === 'skip' ? btn('unskip', x.id, 'Bring back') : x.ty === 'task' ? btn('postpone', x.id, 'Another day') : '']))}</div>`
      : '') +
      (dueNow().length
        ? `<div class="part"><h2>Added for today</h2>${rows(dueNow().map((q) => [esc(q.text) + sub(len(q.min || 15) + (q.must ? ', must happen' : '')), btn('task', q.id, 'Edit')]))}</div>`
        : '') +
      (L.length
        ? `<div class="part"><h2>For another day</h2>${rows(L.map((q) => [esc(q.text) + sub(len(q.min || 15)), btn('totoday', q.id, 'Today')]))}</div>`
        : '') +
      (dn.length
        ? `<div class="part"><h2>Done today</h2>${rows(dn.map((q) => [esc(q.text), btn('untask', q.id, 'Undo')]))}</div>`
        : ''),
  );
}
function planLine() {
  if (!ready() && !off) return '';
  const [f, t] = span_(),
    P = fit(f, t);
  return P.cap < 5 || !P.n ? 'Plan my day' : `Plan what’s left (${P.n})`;
}
{
  const B = $('band'),
    at = (e) => {
      const r = B.getBoundingClientRect();
      return Math.max(
        300,
        Math.min(
          1500,
          Math.round((range()[0] + ((e.clientX - r.left) / r.width) * (1500 - range()[0])) / 5) * 5,
        ),
      );
    },
    mv = (w, m) => {
      const n = Math.max(300, Math.min(1495, up5(nowM())));
      if (w === 'f')
        ((drag.f = Math.max(n, Math.min(m, 1495))), (drag.t = Math.max(drag.t, drag.f + 5)));
      else drag.t = Math.max(m, drag.f + 5);
    };
  const start = (w, e) => {
    const [f, t] = span_();
    drag = { f, t, w };
    B.setPointerCapture(e.pointerId);
    mv(w, at(e));
    drawPlan();
    e.preventDefault();
  };
  B.addEventListener('pointerdown', (e) => {
    if (e.target.closest('#ht')) return start('t', e);
    if (e.target.closest('#hf')) return start('f', e);
    const [f, t] = span_(),
      m = at(e);
    if (e.pointerType === 'mouse')
      start(m <= t && Math.abs(m - f) <= Math.abs(m - t) ? 'f' : 't', e);
  });
  B.addEventListener('click', (e) => {
    if (drag || B._d || e.target.closest('.han')) {
      B._d = 0;
      return;
    }
    const [f, t] = span_(),
      m = at(e),
      w = m <= t && Math.abs(m - f) <= Math.abs(m - t) ? 'f' : 't';
    drag = { f, t, w };
    mv(w, m);
    keep();
  });
  B.addEventListener('pointermove', (e) => {
    if (drag) {
      mv(drag.w, at(e));
      drawPlan();
    }
  });
  const keep = () => {
    if (!drag) return;
    const p = { ...day(now()).plan, from: drag.f, to: drag.t };
    drag = null;
    B._d = 1;
    setTimeout(() => (B._d = 0), 60);
    edit(now(), (d) => (d.plan = p));
    drawPlan();
  };
  B.addEventListener('pointerup', keep);
  B.addEventListener('pointercancel', keep);
  for (const [i, w] of [
    ['hf', 'f'],
    ['ht', 't'],
  ])
    $(i).addEventListener('keydown', (e) => {
      const s = { ArrowLeft: -5, ArrowRight: 5, PageDown: -60, PageUp: 60 }[e.key];
      if (!s) return;
      e.preventDefault();
      const [f, t] = span_();
      drag = { f, t, w };
      mv(w, (w === 'f' ? f : t) + s);
      keep();
    });
}
$('qf').onsubmit = (e) => {
  e.preventDefault();
  const t = $('qt').value.trim();
  if (t && put('tasks', id(), { text: t, min: guess(t), date: now(), at: Date.now() }))
    $('qt').value = '';
};
const guess = (t) =>
  /\b(call|text|message|reply|email|mail|pay|book|order|buy|ask|send|check|submit)\b/i.test(t)
    ? 10
    : /\b(study|project|build|write|clean|cook|report|prepare|practi[sc]e|finish|learn|design|fix)\b/i.test(
          t,
        )
      ? 30
      : 15;
