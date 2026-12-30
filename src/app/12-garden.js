/* ---------- the garden: how it's going ---------- */
/* Every day is a flower. How tall it grows is how much was done, its colour is how the day felt.
   A rest day is a mushroom and a missed day is only grass, because grass is part of a garden too. */
const PETAL = ['#8ea2ee', '#b79af0', '#f7a9bd', '#ffb765', '#ffe27d'];
const roomy = matchMedia('(min-width: 900px)');
roomy.addEventListener('change', () => draw());
const did = (k) => {
  const L = habits();
  return L.length ? L.reduce((a, h) => a + Math.min(1, share(h, k)), 0) / L.length : 0;
};
const bloom = (x, y, r, c, kind) => {
  const dark = mix(c, '#7b2f58', 0.32),
    ring = (n, rx, ry, d, f, o = 0) =>
      Array.from(
        { length: n },
        (_, i) =>
          `<ellipse cx="${x}" cy="${y - d}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${(360 / n) * i + o} ${x} ${y})"/>`,
      ).join('');
  if (kind === 1)
    // a tulip
    return `<path d="M${x - r} ${y - r * 0.5}q${r * 0.5} ${r * 0.35} ${r} ${-r * 0.75}q${r * 0.5} ${r * 1.1} ${r} ${r * 0.75}q${r * 0.3} ${r * 1.5}-${r} ${r * 1.5}t-${r}-${r * 1.5}z" fill="${c}"/><path d="M${x} ${y - r * 1.25}q${r * 0.62} ${r} 0 ${r * 2.2}q-${r * 0.62}-${r * 1.2} 0-${r * 2.2}z" fill="${mix(c, '#ffffff', 0.35)}"/>`;
  if (kind === 2)
    // a round, many-petalled one
    return `${ring(9, r * 0.36, r * 0.52, r * 0.66, dark, 20)}${ring(8, r * 0.32, r * 0.42, r * 0.42, c)}<circle cx="${x}" cy="${y}" r="${r * 0.3}" fill="${mix(c, '#ffffff', 0.45)}"/>`;
  return `${ring(6, r * 0.38, r * 0.55, r * 0.6, c)}<circle cx="${x}" cy="${y}" r="${r * 0.34}" fill="${c === PETAL[4] ? '#e58a4e' : '#ffe9a8'}"/><circle cx="${x - r * 0.08}" cy="${y - r * 0.08}" r="${r * 0.16}" fill="#fff" opacity=".6"/>`;
};
const tuft = (c) =>
  `<g fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"><path d="M24 100q-1-12-8-17M25 100q0-16 1-24M26 100q2-11 9-15"/></g>`;
const flower = (k) => {
  const T = now(),
    m = day(k).mood,
    r = hash('fl' + k),
    lean = (r - 0.5) * 12,
    green = mix('#86cf9b', '#52a08c', r * 0.8);
  if (k > T)
    return `<path d="M25 100v-7" stroke="${green}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`;
  if (state(k) === 'rest')
    return '<path d="M20 100q2-9 1-15h8q-1 7 1 15z" fill="#fff0dc"/><path d="M10 87q1-17 15-17t15 17q-15 5-30 0z" fill="#d9667a"/><g fill="#fff0dc"><circle cx="19" cy="80" r="2.500"/><circle cx="28" cy="76" r="2"/><circle cx="33" cy="83" r="2"/></g>';
  if (state(k) === 'blank') return tuft(green);
  const v = did(k),
    top = 78 - 46 * v,
    x = 25 + lean * 0.6,
    c = m ? PETAL[m - 1] : '#fff3e0';
  return `<path d="M25 100Q${25 - lean} ${(100 + top) / 2} ${x} ${top}" fill="none" stroke="${green}" stroke-width="3" stroke-linecap="round"/><path d="M25 97q-13-2-14-15 13 1 14 15zM25 92q11-3 13-14-12 1-13 14z" fill="${green}"/>${bloom(x, top, 11 + 4 * v, c, Math.floor(r * 3))}`;
};
/* a tree for each month of the year, fuller the more days were kept */
const orchard = (m) => {
  const T = now(),
    ds = mdays(m).filter((k) => k <= T),
    n = ds.filter((k) => state(k) === 'lit').length,
    v = ds.length ? n / ds.length : 0,
    moods = ds.map((k) => day(k).mood).filter(Boolean),
    c = moods.length
      ? PETAL[Math.round(moods.reduce((a, b) => a + b, 0) / moods.length) - 1]
      : '#fff3e0';
  if (!n)
    return `<path d="M25 100V84" stroke="#8a6a63" stroke-width="3" stroke-linecap="round"/><path d="M25 88q8-1 9-9-9 0-9 9z" fill="#5d9f78" opacity="${ds.length ? 1 : 0.5}"/>`;
  const r = 10 + 11 * v,
    y = 74 - 20 * v;
  return `<path d="M23 100q3-14 1-${(100 - y).toFixed()}h3q-1 14 1 ${(100 - y).toFixed()}z" fill="#8a5f5c"/><g fill="${mix(c, '#5d9f78', 0.55)}"><circle cx="${25 - r * 0.6}" cy="${y + 3}" r="${r * 0.7}"/><circle cx="${25 + r * 0.6}" cy="${y + 3}" r="${r * 0.7}"/><circle cx="25" cy="${y - r * 0.4}" r="${r}"/></g>${Array.from(
    { length: Math.ceil(v * 12) },
    (_, i) => {
      const a = hash(m + i) * 6.28,
        q = Math.sqrt(hash(i + m)) * r;
      return `<circle cx="${(25 + Math.cos(a) * q * 1.15).toFixed(1)}" cy="${(y - r * 0.25 + Math.sin(a) * q * 0.9).toFixed(1)}" r="2.600" fill="${mix(c, '#ffffff', 0.2)}"/>`;
    },
  ).join('')}`;
};
const HILLS = { night: '#3f5f7d', dusk: '#6d6a72', dawn: '#4d776f', day: '#417a62' };
function meadow(ks) {
  const T = now(),
    year = ks.length > 40,
    list = year ? [...new Set(ks.map((k) => k.slice(0, 7)))] : ks,
    per =
      roomy.matches && list.length !== 7 ? (year ? 12 : 16) : year ? 6 : list.length > 7 ? 8 : 7,
    beds = [];
  for (let i = 0; i < list.length; i += per) beds.push(list.slice(i, i + per));
  const one = (k, i) => {
    const y = (hash('fy' + k) * 10).toFixed();
    if (year)
      return `<div class="plot" style="--y:${y}px"><svg viewBox="0 0 50 104" role="img" aria-label="${mname(k)}, ${pl(mdays(k).filter((d) => state(d) === 'lit').length, 'day')}">${orchard(k)}</svg><span aria-hidden="true">${mname(k).slice(0, 3)}</span></div>`;
    const word =
      k > T ? 'still to come' : { lit: 'in bloom', rest: 'rested', blank: 'grass' }[state(k)];
    return `<button class="plot${k === T ? ' on' : ''}" style="--y:${y}px" id="pd-${k}" ${k > T ? 'disabled' : `data-a="day" data-v="${k}"`} aria-label="${pretty(k)}, ${word}"><svg viewBox="0 0 50 104" aria-hidden="true">${flower(k)}</svg><span aria-hidden="true">${ks.length === 7 ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'][i] : +k.slice(8)}</span></button>`;
  };
  return `<div class="meadow ${sky()} ${ks.length === 7 ? 'few' : ''}">${beds
    .map(
      (b, i) =>
        `<div class="bed" style="--g:${mix(HILLS[sky()], '#1f3f52', (i / Math.max(1, beds.length)) * 0.6)}"><svg class="rise" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="${i % 2 ? 'M0 22Q90 0 200 14T400 6V40H0z' : 'M0 8Q110 26 220 10T400 20V40H0z'}"/></svg><div class="row" style="--n:${per}">${b.map((k, j) => one(k, j)).join('')}</div></div>`,
    )
    .join('')}</div>`;
}
/* a pot for each habit: more leaves and more flowers the more often it was looked after */
const pot = (h, i, r) => {
  const c = HUE[kin(h, i)],
    g = '#7fbf8f',
    k = kin(h, i) % 3,
    leaf = (x, y, s, f) =>
      `<path d="M${x} ${y}q${s * 17}-2 ${s * 19}-16q${s * -17} 0 ${s * -19} 16z" fill="${f ? '#5fa27a' : g}"/>`,
    tall = 20 + 48 * r,
    top = 96 - tall,
    pairs = Math.round(r * 4);
  let s = '';
  if (r <= 0) s = `<path d="M60 96v-7" stroke="${g}" stroke-width="4" stroke-linecap="round"/>`;
  else {
    s = `<path d="M60 96Q${57} ${96 - tall / 2} 60 ${top}" stroke="#5fa27a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    if (r > 0.3)
      s += `<path d="M60 88Q38 ${92 - tall * 0.4} 34 ${top + 20}" stroke="#5fa27a" stroke-width="3.500" fill="none" stroke-linecap="round"/>`;
    if (r > 0.55)
      s += `<path d="M60 86Q82 ${90 - tall * 0.4} 87 ${top + 14}" stroke="#5fa27a" stroke-width="3.500" fill="none" stroke-linecap="round"/>`;
    for (let j = 0; j <= pairs; j++) {
      const y = 94 - (j / (pairs + 1)) * tall * 0.85;
      s += leaf(60, y, 1, j % 2) + leaf(60, y - 3, -1, !(j % 2));
    }
    if (r > 0.3) s += bloom(34, top + 18, 10, mix(c, '#ffffff', 0.15), k);
    if (r > 0.55) s += bloom(87, top + 12, 11, mix(c, '#ffffff', 0.28), k);
    s += bloom(60, top, 9 + 6 * r, c, k);
  }
  return `<svg viewBox="0 0 120 136" aria-hidden="true">${s}<path d="M34 98h52l-7 32q-1 4-5 4H46q-4 0-5-4z" fill="${mix(c, '#7b3f58', 0.25)}"/><path d="M34 98h52l-2 9H36z" fill="#2b1b3d" opacity=".18"/><rect x="29" y="92" width="62" height="11" rx="4" fill="${c}"/><path d="M47 113l3 15" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".3"/></svg>`;
};
/* one month of one habit, as a small patchwork */
const patch = (h, i, m) => {
  const c = HUE[kin(h, i)],
    lead = (dt(m + '-01').getDay() + 6) % 7;
  return `<div class="patch" aria-hidden="true" style="--c:${c}">${'<i class="o"></i>'.repeat(lead)}${mdays(
    m,
  )
    .map((k) => {
      const v = Math.min(1, share(h, k));
      return k > now()
        ? '<i class="f"></i>'
        : v
          ? `<i class="d" style="--v:${(0.45 + v * 0.55).toFixed(2)}"><svg viewBox="0 0 24 24">${bloom(12, 12, 8.5, mix(c, '#ffffff', 0.55), kin(h, i) % 3)}</svg></i>`
          : '<i></i>';
    })
    .join('')}</div>`;
};
VIEWS.progress = () => {
  const T = now(),
    ks = spanKeys(span),
    past = ks.filter((k) => k <= T),
    lit = past.filter((k) => state(k) === 'lit').length,
    rn = runNow(),
    best = runBest(),
    st = goals().flatMap((g) => g.steps || []),
    sd = st.filter((s) => s.d).length,
    bk = vals(S.books, () => 0).find((b) => b.status === 'now'),
    felt = [1, 2, 3, 4, 5].map((m) => past.filter((k) => day(k).mood === m).length),
    most = Math.max(1, ...felt),
    wins = Object.keys(S.wins).length;
  return `<div class="gtop"><div><h1>The garden</h1><p class="soft">${
    lit
      ? `${pl(lit, 'day')} in bloom${rn > 1 ? `, ${rn} in a row` : ''}. ${best > 1 ? (rn >= best ? 'Your longest run yet.' : `Your longest run was ${best}.`) : 'Every garden starts like this.'}`
      : 'Nothing planted here yet. One small thing is enough to grow a flower.'
  }</p></div><div class="spans">${[
    ['week', 'This week'],
    ['month', mname(T.slice(0, 7))],
    ['year', T.slice(0, 4)],
  ]
    .map(
      ([k, t]) =>
        `<button id="sp${k}" data-a="span" data-v="${k}" aria-pressed="${span === k}">${t}</button>`,
    )
    .join('')}</div></div>
  ${meadow(ks)}
  <p class="key">${span === 'year' ? 'A tree for every month. Fuller means more days kept.' : 'A flower for every day, taller when you did more. Tap one to go back to it. A mushroom is a rest, and grass is just grass.'}</p>
  <section><h2>What you’re growing</h2><div class="pots">${habits()
    .map((h, i) => {
      const n = past.filter((k) => val(h, k) > 0).length,
        r = past.length ? past.reduce((a, k) => a + Math.min(1, share(h, k)), 0) / past.length : 0;
      return `<button class="pot" style="--c:${HUE[kin(h, i)]}" id="hb-${esc(h.id)}" data-a="habitview" data-v="${esc(h.id)}">${pot(h, i, n ? Math.max(0.08, r) : 0)}<b>${esc(h.name)}</b><span>${h.kind === 'count' && n ? 'about ' + avg(h, past) + ' of ' + (h.target || 1) : n ? pl(n, 'day') : 'a seed, for now'}</span></button>`;
    })
    .join('')}</div></section>
  <section><h2>The moons you had</h2>${
    felt.some(Boolean)
      ? `<div class="sky5">${felt
          .map(
            (n, i) =>
              `<div><i style="--z:${n ? (30 + 42 * Math.sqrt(n / most)).toFixed() : 18}px;--o:${n ? 1 : 0.35}">${phase(i)}</i><b>${n}</b><span>${MOOD[i]}</span></div>`,
          )
          .join('')}</div>`
      : '<p class="soft">Pick a moon on the Today page and they gather here.</p>'
  }</section>
  <section class="further"><a href="#books"><span class="tome" style="--p:${bk?.pages ? Math.min(100, Math.round(((bk.page || 0) / bk.pages) * 100)) : 0}%"></span><span><small>On the bedside table</small><b>${bk ? esc(bk.title) : 'No book yet'}</b><span>${bk ? (bk.page ? 'Page ' + bk.page + (bk.pages ? ' of ' + bk.pages : '') : 'Not started counting pages') : 'Pick one from the shelf'}</span></span></a><a href="#vision"><svg viewBox="0 0 84 60" aria-hidden="true">${Array.from(
    { length: Math.min(7, Math.max(3, st.length)) },
    (_, i, a) => {
      const n = Math.min(7, Math.max(3, st.length)),
        done = i < Math.round((sd / Math.max(1, st.length)) * n) || i < Math.min(1, sd);
      return `<ellipse cx="${10 + (i / (n - 1)) * 64}" cy="${48 - (i / (n - 1)) * 32 + (i % 2 ? 5 : -3)}" rx="${10 - i * 0.6}" ry="${5.5 - i * 0.3}" fill="${done ? '#ffdf9e' : '#ffffff38'}"/>`;
    },
  ).join(
    '',
  )}</svg><span><small>Stepping stones</small><b>${sd} of ${pl(st.length, 'step')}</b><span>towards ${goals().length} ${goals().length === 1 ? 'wish' : 'wishes'}</span></span></a><a href="#wins">${sv('rocket')}<span><small>Little wins</small><b>${wins ? pl(wins, 'thing') + ' kept' : 'None kept yet'}</b><span>For reading on a bad day</span></span></a></section>`;
};
VIEWS.habit = () => {
  const i = habits().findIndex((x) => x.id === arg),
    h = habits()[i],
    T = now(),
    y = T.slice(0, 4);
  if (!h) return '<h1>That one was let go</h1>';
  const all = Object.keys(S.days)
      .filter((k) => val(h, k) > 0)
      .sort(),
    L = [],
    week = [0, 1, 2, 3, 4, 5, 6].filter((n) => val(h, add(T, -n)) > 0).length;
  if ((set().start || T) < y + '-01-01') L.push(y - 1 + '-12');
  for (let n = 1; n <= 12; n++) {
    const m = y + '-' + String(n).padStart(2, '0');
    if (
      m <= T.slice(0, 7) &&
      (m >= (set().start || T).slice(0, 7) || mdays(m).some((k) => val(h, k) > 0))
    )
      L.push(m);
  }
  return `<div class="one">${pot(h, i, Math.min(1, all.length ? 0.15 + all.length / 40 : 0))}<div><h1>${esc(h.name)}</h1><p class="soft">${all.length ? `${pl(all.length, 'day')} in all, ${week} of the last 7.` : 'Still a seed. It’ll wait.'}${h.kind === 'count' && all.length ? ` About ${avg(h, all)} ${esc(h.unit || '')} on days you counted.` : all.length ? ` Last time was ${pretty(all.at(-1))}.` : ''}</p>${btn('habit', h.id, 'Edit this')}</div></div><div class="patches">${L.reverse()
    .map((m) => {
      const n = mdays(m).filter((k) => val(h, k) > 0).length;
      return `<section><h2>${mname(m)}</h2><p class="soft sm">${n ? pl(n, 'day') : 'not yet'}</p>${patch(h, i, m)}</section>`;
    })
    .join('')}</div>`;
};

/* ---------- the planet: the whole year at once ---------- */
const planetAt = $('planet');
let planet = null,
  pyear = 0,
  pday = '',
  pseen = true;
const pdays = (y) =>
  Array.from({ length: 12 }, (_, i) => mdays(y + '-' + String(i + 1).padStart(2, '0')))
    .flat()
    .map((k) => {
      const T = now(),
        m = day(k).mood,
        began = k >= (set().start || T) || state(k) !== 'blank';
      return {
        k,
        kind: k > T || !began ? 'none' : state(k),
        hue: m ? PETAL[m - 1] : '#fff3e0',
        much: +did(k).toFixed(2),
        shape: Math.floor(hash('fl' + k) * 3),
        heart: day(k).heart ? 1 : 0,
        tent: ['leave', 'holiday'].includes(day(k).where) ? placeOf(k)[1] : '',
      };
    });
function drawPlanet() {
  const T = now(),
    on = view === 'progress' && !flat;
  $('globe').hidden = !on;
  if (!on || !(off || ready())) return;
  pyear ||= +T.slice(0, 4);
  $('pyname').textContent = pyear;
  $('py-').disabled = !Object.keys(S.days).some((k) => k < pyear + '-01-01');
  $('py+').disabled = pyear >= +T.slice(0, 4);
  if (!window.openPlanet) return void fetchVillage().then(draw, () => {});
  if (!planet) {
    try {
      planet = window.openPlanet(planetAt, {
        day(k) {
          pday = k;
          drawPlanet();
        },
      });
    } catch {
      return ($('globe').hidden = true);
    }
    new ResizeObserver(fitPlanet).observe(planetAt);
    new IntersectionObserver((e) => (pseen = e.at(-1).isIntersecting)).observe(planetAt);
    requestAnimationFrame(spinPlanet);
  }
  planet.set({ year: pyear, today: T, sky: sky(), days: pdays(pyear) });
  fitPlanet();
  const d = day(pday),
    n = habits().filter((h) => val(h, pday) > 0).length;
  html(
    'pcap',
    pday && pday.startsWith(String(pyear))
      ? `<b>${pretty(pday)}</b><span>${
          [
            d.mood && MOOD[d.mood - 1],
            d.heart && 'a heart',
            placeOf(pday)?.[2],
            n && pl(n, 'thing') + ' done',
            state(pday) === 'rest' && 'a rest',
          ]
            .filter(Boolean)
            .join(', ') || 'Only grass, which is fine'
        }</span>${btn('day', pday, 'Go to this day')}`
      : '<span>Your year, on a planet of its own. Spin it, or tap something that grew. The cat is standing on today.</span>',
  );
  if (still.matches) requestAnimationFrame(() => planet.draw(0, true));
}
function fitPlanet() {
  const r = planetAt.getBoundingClientRect();
  if (!planet || !r.width) return;
  const key = [r.width, r.height].map(Math.round).join();
  if (fitPlanet.was !== key) {
    fitPlanet.was = key;
    planet.size(Math.round(r.width), Math.round(r.height), Math.min(2.5, devicePixelRatio || 1));
  }
  if (still.matches) planet.draw(0, true);
}
let plast = 0;
function spinPlanet(t) {
  requestAnimationFrame(spinPlanet);
  if (view !== 'progress' || still.matches || !pseen || document.hidden || t - plast < 28) return;
  plast = t;
  planet.draw(t / 1000, false);
}
planetAt.addEventListener('pointermove', () => {
  if (still.matches && planet) requestAnimationFrame(() => planet.draw(0, true));
});
Object.assign(A, {
  pyear(v) {
    pyear += +v;
    pday = '';
    draw();
  },
});
