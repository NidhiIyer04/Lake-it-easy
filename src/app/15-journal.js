/* ---------- journal and stickers ---------- */
const INK = '#23434a',
  tx = (t, x, y, z, c = INK, r = 0, f = 'Caprasimo') =>
    `<text x="${x}" y="${y}" font-family="${f},Georgia,serif" font-size="${z}" text-anchor="middle" fill="${c}" ${r ? `transform="rotate(${r} ${x} ${y})"` : ''}>${t}</text>`;
const scal = (n, r, q) => {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832,
      b = ((i + 1) / n) * 6.2832,
      m = (a + b) / 2;
    d +=
      (i ? '' : 'M' + (50 + Math.cos(a) * r).toFixed(1) + ' ' + (50 + Math.sin(a) * r).toFixed(1)) +
      'Q' +
      (50 + Math.cos(m) * (r + q)).toFixed(1) +
      ' ' +
      (50 + Math.sin(m) * (r + q)).toFixed(1) +
      ' ' +
      (50 + Math.cos(b) * r).toFixed(1) +
      ' ' +
      (50 + Math.sin(b) * r).toFixed(1);
  }
  return d + 'Z';
};
const foil = 'url(#foil)',
  W2 = (shape, text) => `<g class="o">${shape}</g>${shape}${text}`,
  D = (s) => `<g class="o">${s}</g>${s}`;
const STK = {
  lake: {
    lantern: D(
      '<path d="M28 74C8 44 22 12 50 12s42 32 22 62z" fill="#f6a765"/><path d="M36 72C24 46 34 18 50 18s26 28 14 54z" fill="#ffd591"/><path d="M30 74h40v9H30z" fill="#a4553f"/><path d="M50 50c8 9 7 19 0 20-7-1-8-11 0-20z" fill="#fff6dc"/>',
    ),
    boat: D(
      '<path d="M50 10v46H26z" fill="#fff3d2"/><path d="M50 10l24 46H50z" fill="#f0b978"/><path d="M4 46l46 14-24 24z" fill="#8fc0b4"/><path d="M96 46L50 60l24 24z" fill="#5f9a92"/><path d="M26 84l24-24 24 24z" fill="#74aca3"/>',
    ),
    moon: D(
      '<path d="M62 10a42 42 0 1 0 26 60A36 36 0 0 1 62 10z" fill="#f7dca4"/><circle cx="42" cy="42" r="5" fill="#e4bf7f"/><circle cx="34" cy="62" r="7" fill="#e4bf7f"/><circle cx="56" cy="74" r="4" fill="#e4bf7f"/>',
    ),
    teapot: D(
      '<path d="M76 40a14 14 0 1 1 0 28" fill="none" stroke="#c98fa3" stroke-width="8"/><path d="M24 62L6 34l9-4 18 16z" fill="#c98fa3"/><ellipse cx="50" cy="56" rx="32" ry="28" fill="#e3aebb"/><path d="M30 32l20-16 20 16z" fill="#a5556f"/><circle cx="50" cy="13" r="5" fill="#f6c777"/><path d="M34 62V50a6 6 0 0 1 12 0v12zM54 62V50a6 6 0 0 1 12 0v12z" fill="#ffe3a0"/>',
    ),
    owl: D(
      '<path d="M50 14c26 0 32 22 30 44S66 90 50 90 22 80 20 58s4-44 30-44z" fill="#a98567"/><path d="M50 46c15 0 20 12 18 24s-10 18-18 18-16-6-18-18 3-24 18-24z" fill="#eedcbc"/><circle cx="38" cy="38" r="12" fill="#fff6e0"/><circle cx="62" cy="38" r="12" fill="#fff6e0"/><circle cx="39" cy="39" r="6" fill="#23434a"/><circle cx="61" cy="39" r="6" fill="#23434a"/><path d="M46 46h8l-4 8z" fill="#e79a4c"/><path d="M26 20l10 8-12 4zM74 20l-10 8 12 4z" fill="#8a6a50"/>',
    ),
    whale: D(
      '<path d="M8 56c0-20 20-30 42-28 20 2 28 14 28 26l14-14c4 10 2 20-8 24 4 8 0 14-8 14-28 6-68 4-68-22z" fill="#6ba3ab"/><path d="M12 66c12 6 30 8 50 4-14 12-42 12-50-4z" fill="#dcebe2"/><circle cx="26" cy="52" r="3" fill="#23434a"/><path d="M42 26q-4-12-14-12M42 26q2-14 14-12" fill="none" stroke="#8fc3c6" stroke-width="5" stroke-linecap="round"/>',
    ),
    cons:
      D(`<path d="M12 60L30 30 54 44 70 18 90 40 74 74 40 82z" fill="#1d4a57"/>`) +
      '<path d="M12 60L30 30 54 44 70 18 90 40 74 74 40 82z" fill="none" stroke="#f7dca4" stroke-width="1.500"/><g fill="#fff3d2"><circle cx="12" cy="60" r="4"/><circle cx="30" cy="30" r="5"/><circle cx="54" cy="44" r="4"/><circle cx="70" cy="18" r="5"/><circle cx="90" cy="40" r="4"/><circle cx="74" cy="74" r="5"/><circle cx="40" cy="82" r="4"/></g>',
  },
  words: {
    datenight: W2(
      '<path d="M50 90C14 64 4 45 11 28c7-17 30-16 39 3 9-19 32-20 39-3 7 17-3 36-39 62z" fill="#d9566f"/><path d="M20 32q5-10 15-9" fill="none" stroke="#f7a9b8" stroke-width="4" stroke-linecap="round"/>',
      tx('date', 50, 47, 19, '#fff3e2') + tx('night', 50, 65, 17, '#ffdf9e'),
    ),
    showed: W2(
      `<path d="${scal(14, 38, 13)}" fill="${foil}"/>`,
      tx('i showed', 50, 48, 17) + tx('up', 50, 67, 22),
    ),
    step: W2(
      '<path d="M6 34h88l-10 16 10 16H6l10-16z" fill="#c96f55"/>',
      tx('one small step', 50, 55, 11.5, '#fff6e0'),
    ),
    magic: W2(
      '<path d="M22 72C4 72 4 50 20 48 18 28 44 22 52 38c14-10 32 2 28 18 14 2 12 18-2 16z" fill="#c9b3dd"/>',
      tx('magic', 50, 56, 18) + tx('happened', 50, 68, 11),
    ),
    proud: W2(
      '<path d="M50 88C16 64 6 46 12 30c6-16 28-16 38 2 10-18 32-18 38-2 6 16-4 34-38 58z" fill="#e58d84"/>',
      tx('so proud', 50, 48, 16, '#fff8ea'),
    ),
    brave: W2(
      '<path d="M50 6l12 25 28 4-20 20 5 28-25-14-25 14 5-28L10 35l28-4z" fill="#f4c56b"/>',
      tx('brave', 50, 57, 16),
    ),
    rest: W2(
      '<rect x="6" y="32" width="88" height="36" rx="18" fill="#8fb7ad"/>',
      tx('rest is a plan', 50, 55, 12),
    ),
    cosy: W2(
      `<path d="M8 34h84v10a6 6 0 0 0 0 12v10H8V56a6 6 0 0 0 0-12z" fill="${foil}"/>`,
      tx('cosy night in', 50, 55, 12),
    ),
    people: W2(
      '<circle cx="50" cy="50" r="40" fill="#23434a"/>',
      tx('with my', 50, 46, 16, '#f7dca4') + tx('people', 50, 64, 18, '#f7dca4'),
    ),
    plot: W2(
      '<path d="M14 24l72-8 2 56-40 4-12 14-2-12-18 2z" fill="#fff3d2" stroke="#23434a" stroke-width="2"/>',
      tx('plot', 50, 46, 20, '#c96f55', -5) + tx('twist!', 51, 64, 18, '#c96f55', -5),
    ),
    built: W2(
      `<path d="${scal(9, 34, 24)}" fill="#6ba3ab"/>`,
      tx('i built', 50, 48, 16, '#fff8ea') + tx('that', 50, 66, 19, '#fff8ea'),
    ),
  },
  bits: {
    date: D(
      '<path d="M50 6C44-2 33 3 37 12q3 7 13 13 10-6 13-13c4-9-7-14-13-6z" fill="#e8526f"/><g transform="rotate(13 30 60)"><path d="M16 34h28q1 24-14 25Q15 58 16 34z" fill="#fff3e2"/><path d="M17 42h26q-1 16-13 17-12-1-13-17z" fill="#c8405f"/><path d="M28 58h4v22h8v5H20v-5h8z" fill="#fff3e2"/></g><g transform="rotate(-13 70 60)"><path d="M56 34h28q1 24-14 25-15-1-14-25z" fill="#fff3e2"/><path d="M57 42h26q-1 16-13 17-12-1-13-17z" fill="#c8405f"/><path d="M68 58h4v22h8v5H60v-5h8z" fill="#fff3e2"/></g><path d="M50 30v-5M43 32l-3-4M57 32l3-4" stroke="#f0b43c" stroke-width="3" stroke-linecap="round"/>',
    ),
    chai: D(
      '<path d="M24 34h46l-5 48H29z" fill="#d99a62"/><path d="M22 26h50v10H22z" fill="#f6ead3"/><path d="M38 18q-6-6 0-12M52 18q-6-6 0-12" fill="none" stroke="#9fb9b4" stroke-width="4" stroke-linecap="round"/><path d="M27 52h40l-1 8H28z" fill="#f6ead3"/>',
    ),
    books: D(
      '<path d="M14 66h66v16H14z" fill="#a5485a"/><path d="M20 48h62v18H20z" fill="#5f9a92"/><path d="M12 32h58v16H12z" fill="#f0b978"/><path d="M80 66v16l6-2V68zM70 32v16l5-2V34z" fill="#fff6e0"/>',
    ),
    cat: D(
      '<path d="M14 68c0-22 20-32 42-30 22 2 32 16 30 30-2 12-14 14-36 14S14 82 14 68z" fill="#e0a071"/><path d="M16 60c-6-10 0-24 6-26l8 8c6-2 10-2 14 0l8-8c6 4 8 18 2 26-8 10-30 10-38 0z" fill="#edb98d"/><path d="M26 54q4 4 8 0M40 54q4 4 8 0" fill="none" stroke="#5a3a30" stroke-width="2.500" stroke-linecap="round"/><path d="M35 58h4l-2 3z" fill="#c25f5f"/><path d="M84 66q12-2 8-18" fill="none" stroke="#e0a071" stroke-width="9" stroke-linecap="round"/>',
    ),
    flower: D(
      '<path d="M50 56q-4 20 2 38" fill="none" stroke="#5f9a72" stroke-width="5"/><path d="M52 80q14-12 20 0-10 8-20 0z" fill="#7bb58c"/><g fill="#eaa0ae"><circle cx="50" cy="20" r="14"/><circle cx="30" cy="34" r="14"/><circle cx="70" cy="34" r="14"/><circle cx="38" cy="54" r="14"/><circle cx="62" cy="54" r="14"/></g><circle cx="50" cy="38" r="11" fill="#f7cf7d"/>',
    ),
    brush: D(
      '<path d="M66 6l12 10-34 44-12-10z" fill="#c98a55"/><path d="M34 48l12 10-4 6-14-10z" fill="#c9d6d2"/><path d="M28 54l14 10c-2 20-18 22-32 26 8-8 4-24 18-36z" fill="#c96f55"/>',
    ),
    rocket: D(
      '<path d="M88 12L10 44l24 10z" fill="#fff3d2"/><path d="M88 12L34 54l4 30 14-18z" fill="#a9cbc4"/><path d="M88 12L52 66l22 12z" fill="#f6ead3"/><path d="M6 74q14 10 24-2" fill="none" stroke="#c96f55" stroke-width="3" stroke-dasharray="4 6" stroke-linecap="round"/>',
    ),
    sun: D(
      `<path d="${scal(12, 30, 22)}" fill="#f4b45f"/><circle cx="50" cy="50" r="22" fill="#ffd993"/>`,
    ),
    star: D(
      `<path d="M50 6c4 30 14 40 44 44-30 4-40 14-44 44-4-30-14-40-44-44 30-4 40-14 44-44z" fill="${foil}"/>`,
    ),
  },
  tape: Object.fromEntries(
    [
      ['t1', '#8fb7ad', '#a9cdc3'],
      ['t2', '#e3a392', '#eebaa9'],
      ['t3', '#f0cd8c', '#f7deac'],
      ['t4', '#23434a', '#31585f'],
    ].map(([k, a, b], n) => [
      k,
      `<path d="M2 40l3-3-3-3 3-3-3-3 1-1h94l1 1-3 3 3 3-3 3 3 3-3 3 3 3v9l-3 2 1 2H3l2-2-3-3 3-3z" fill="${a}" opacity=".92"/>${n === 3 ? '<g fill="#f7dca4"><circle cx="16" cy="44" r="2.500"/><circle cx="33" cy="38" r="2"/><circle cx="50" cy="46" r="2.500"/><circle cx="67" cy="38" r="2"/><circle cx="84" cy="45" r="2.500"/></g>' : n === 1 ? Array.from({ length: 7 }, (_, i) => `<circle cx="${14 + i * 12}" cy="${i % 2 ? 37 : 47}" r="3.500" fill="${b}"/>`).join('') : Array.from({ length: 8 }, (_, i) => `<path d="M${8 + i * 11} 28h5l-3 28h-5z" fill="${b}"/>`).join('')}`,
    ]),
  ),
};
const ALL = Object.assign({}, ...Object.values(STK)),
  sv = (k) => (ALL[k] ? `<svg viewBox="0 0 100 100" aria-hidden="true">${ALL[k]}</svg>` : '');
let deco = false,
  tab = 'lake',
  sel = -1,
  fresh_ = -1;
const pkey = () => (view === 'journal' ? 'm-' + cal : 'd-' + cur),
  stick = (k) => S.journal[k]?.st || [];
function lay_(root, k) {
  const deco_ = deco && k === pkey();
  const L = root.querySelector('.lay'),
    h = stick(k)
      .map(
        (q, i) =>
          `<div class="stk ${deco_ && sel === i ? 'on' : ''} ${fresh_ === i ? 'new' : ''}" data-i="${i}" style="left:${q.x * 100}%;top:${(q.y * 100).toFixed(2)}cqw;--s:${q.s};--r:${q.r}deg" ${deco_ ? `role="button" aria-label="Sticker"` : 'aria-hidden="true"'}>${sv(q.i)}</div>`,
      )
      .join('');
  if (L._h !== h && !hold) {
    L._h = h;
    L.innerHTML = h;
  }
  root.classList.toggle('dec', deco_);
}
function tray() {
  const on = deco && (view === 'journal' || view === 'page');
  $('tray').hidden = !on;
  for (const [i, v] of [
    ['dec1', 'page'],
    ['dec2', 'journal'],
  ])
    $(i).textContent = deco && view === v ? 'Done' : 'Stickers';
  $('page').style.paddingBottom = on ? '290px' : '110px';
  $('toast').style.bottom = on ? '232px' : '';
  if (!on) return;
  html(
    'tb',
    sel >= 0 && stick(pkey())[sel]
      ? [
          ['s-', 'Smaller'],
          ['s+', 'Bigger'],
          ['r-', 'Turn left'],
          ['r+', 'Turn right'],
          ['top', 'To front'],
          ['x', 'Peel off'],
        ]
          .map(
            ([v, t]) =>
              `<button id="k${v}" data-a="tweak" data-v="${v}" style="color:var(--ink)">${t}</button>`,
          )
          .join('')
      : [
          ['lake', 'The lake'],
          ['words', 'Words'],
          ['bits', 'Little things'],
          ['tape', 'Tape'],
        ]
          .map(
            ([v, t]) =>
              `<button id="k${v}" data-a="tab" data-v="${v}" aria-pressed="${tab === v}">${t}</button>`,
          )
          .join(''),
  );
  html(
    'sts',
    Object.keys(STK[tab])
      .map(
        (k) =>
          `<button id="sk-${k}" data-a="stick" data-v="${k}" aria-label="${k} sticker">${sv(k)}</button>`,
      )
      .join(''),
  );
}
function saveSt(f) {
  const k = pkey(),
    j = structuredClone(S.journal[k] || {});
  j.st = j.st || [];
  f(j.st);
  return put('journal', k, j);
}
let hold = null;
for (const i of ['sh1', 'sh2']) {
  const sh = $(i);
  sh.addEventListener('pointerdown', (e) => {
    if (!deco) return;
    const mine = i === 'sh1' ? 'page' : 'journal';
    if (view !== mine) {
      view = mine;
      sel = -1;
    }
    const s = e.target.closest('.stk');
    if (!s) {
      if (sel >= 0 && !e.target.closest('textarea')) {
        sel = -1;
        draw();
      }
      return;
    }
    e.preventDefault();
    sel = +s.dataset.i;
    const q = stick(pkey())[sel],
      r = sh.getBoundingClientRect();
    hold = { s, q: { ...q }, x: e.clientX, y: e.clientY, w: r.width, h: r.height };
    for (const o of sh.querySelectorAll('.stk')) o.classList.toggle('on', o === s);
    s.classList.remove('new');
    sh.setPointerCapture(e.pointerId);
    tray();
  });
  sh.addEventListener('pointermove', (e) => {
    if (!hold) return;
    const w = hold.w,
      x = Math.max(0.02, Math.min(0.98, hold.q.x + (e.clientX - hold.x) / w)),
      y = Math.max(0.02, Math.min(hold.h / w - 0.02, hold.q.y + (e.clientY - hold.y) / w));
    hold.n = { x, y };
    hold.s.style.left = x * 100 + '%';
    hold.s.style.top = y * 100 + 'cqw';
  });
  const drop = () => {
    const h = hold;
    hold = null;
    if (h?.n) {
      fresh_ = -1;
      saveSt((L) => {
        if (L[sel]) Object.assign(L[sel], { x: +h.n.x.toFixed(4), y: +h.n.y.toFixed(4) });
      });
    } else draw();
  };
  sh.addEventListener('pointerup', drop);
  sh.addEventListener('pointercancel', drop);
  sh.style.containerType = 'inline-size';
}
const BAN = (m) => {
  const c = {
      winter: ['#c9d6e2', '#7f9cae', '#f3ecdc'],
      spring: ['#f0c3c6', '#a5b98f', '#fff1e6'],
      summer: ['#f4c27f', '#d98a63', '#fff0cf'],
      monsoon: ['#9cc4b6', '#4f8c7e', '#e3efe4'],
      autumn: ['#edb476', '#a5633f', '#fbe6c4'],
    }[
      [
        'winter',
        'winter',
        'spring',
        'summer',
        'summer',
        'monsoon',
        'monsoon',
        'monsoon',
        'monsoon',
        'autumn',
        'autumn',
        'winter',
      ][+m.slice(5) - 1]
    ],
    dots = [];
  for (let y = 0; y < 11; y++)
    for (let x = 0; x < 34; x++)
      dots.push(
        `<circle cx="${x * 12 + (y % 2) * 6}" cy="${y * 12 + 4}" r="${(1 + 3.4 * (1 - y / 11)).toFixed(1)}"/>`,
      );
  return `<svg class="ban" viewBox="0 0 390 132" aria-hidden="true"><rect width="390" height="132" fill="${c[0]}"/><g fill="${c[1]}" opacity=".38">${dots.join('')}</g><circle cx="${90 + hash(m) * 210}" cy="50" r="31" fill="#fffdf6"/><circle cx="${90 + hash(m) * 210}" cy="50" r="26" fill="#f7dca4"/><path d="M-4 134V96Q60 52 128 90T262 82T394 74V134Z" fill="${c[1]}" stroke="#fffdf6" stroke-width="6"/><path d="M-4 134V116Q90 92 180 112T394 104V134Z" fill="#23434a" stroke="#fffdf6" stroke-width="6"/><g transform="translate(${hash(m + 'b') * 230 + 30} 74) scale(.5)">${STK.lake.boat}</g></svg>`;
};
function drawLeaf() {
  const T = now(),
    D_ = day(cur),
    d = dt(cur),
    w = WD[d.getDay()];
  $('ln').disabled = cur >= T;
  html('jd', esc(w.slice(0, -3)) + '<i>day</i>');
  $('js').textContent =
    d.getDate() +
    ' ' +
    MON[d.getMonth()] +
    ' ' +
    d.getFullYear() +
    (D_.mood
      ? ', feeling ' + MOOD[D_.mood - 1].toLowerCase()
      : D_.energy === 'rest'
        ? ', a rest day'
        : '');
  if (!noteT && $('jnote').value !== (D_.note || '')) $('jnote').value = D_.note || '';
  grow_();
  const H = habits()
    .map((h, i) => [h, i])
    .filter(([h]) => val(h, cur) > 0);
  html(
    'jdid',
    H.map(
      ([h, i]) =>
        `<span>${hut(kin(h, i), true).replaceAll('#ffdb98', '#f0a94f').replaceAll('#efe2c4', '#c9b48c')}${h.kind === 'count' ? val(h, cur) + ' ' + esc(h.unit || '') : esc(h.name)}</span>`,
    ).join('') +
      vals(S.tasks, () => 0)
        .filter((t) => t.done === cur)
        .map(
          (t) =>
            `<span style="width:auto;max-width:150px;align-content:end;color:#a4553f">✓ ${esc(t.text)}</span>`,
        )
        .join(''),
  );
  html('jmarks', marks('jm'));
  lay_($('sh1'), 'd-' + cur);
}
const grow_ = () => {
  const n = $('jnote');
  n.style.height = 'auto';
  n.style.height = Math.max(192, n.scrollHeight) + 'px';
};
/* on a wide screen the month and the day lie open side by side, like a notebook */
const spread = () => roomy.matches && (view === 'journal' || view === 'page');
function drawMonth() {
  const shy = !!set().quiet,
    C = cycles(),
    T = now(),
    ks = mdays(cal),
    L = opens(cal);
  $('mn').disabled = cal >= T.slice(0, 7);
  html(
    'jm',
    `<h1>${mname(cal).slice(0, -3)}<i>${mname(cal).slice(-3)}</i></h1><p class="hand2">${set().focus?.[cal] ? 'leaning into ' + esc(set().focus[cal]) : cal.slice(0, 4)}</p>${BAN(cal)}<div class="jcal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((x) => `<b>${x}</b>`).join('')}${'<i></i>'.repeat((dt(ks[0]).getDay() + 6) % 7)}${ks
      .map((k) => {
        const st = stick('d-' + k)
            .filter((q) => !/^t\d$/.test(q.i))
            .at(-1),
          D_ = day(k);
        const P = placeOf(k),
          b = shy ? {} : body(k),
          hurt = shy ? 0 : aches(k).length,
          due = !shy && cyclic() && k > T && k === C.next,
          first = !shy && cyclic() && began(k),
          said = [
            D_.heart && 'a heart',
            P?.[2],
            first && 'period started',
            b.sick && 'sick day',
            hurt && pl(hurt, 'ache'),
            b.doc && 'doctor',
            due && 'period may be due',
          ].filter(Boolean);
        return `<button id="j${k}" class="${k === T ? 't' : ''}${k === cur && spread() ? ' sel' : ''}${P ? ' at' : ''}" ${P ? `style="--k:${P[1]}"` : ''} data-a="leaf" data-v="${k}" ${k > T ? 'disabled' : ''} aria-label="${pretty(k)}${said.length ? ', ' + said.join(', ') : ''}"><b>${dt(k).getDate()}</b>${D_.heart ? `<span class="hrt">${heartSvg}</span>` : ''}${st ? sv(st.i) : state(k) === 'lit' ? sv('lantern') : ''}${D_.mood ? phase(D_.mood - 1).replace('<svg', '<svg class="m"') : ''}<span class="tiny">${first ? `<i style="color:#d8405e">${dropSvg}</i>` : due ? `<i class="due">${dropSvg}</i>` : ''}${b.sick || hurt ? `<i style="color:#e08a4c">${patchSvg}</i>` : ''}${b.doc ? `<i style="color:#2f8f7d">${docSvg}</i>` : ''}</span></button>`;
      })
      .join('')}</div>`,
  );
  lay_($('sh2'), 'm-' + cal);
  const n = (f) => ks.filter(f).length,
    sum = [
      [n((k) => day(k).heart), 'heart', '#ee6f86'],
      ...Object.entries(SPENT).map(([w, [t, c]]) => [
        n((k) => day(k).where === w),
        t.toLowerCase(),
        c,
      ]),
    ].filter((x) => x[0]);
  html(
    'under',
    `<div class="legend">${sum.map(([x, t, c]) => `<span style="--k:${c}"><b>${x}</b> ${t === 'heart' && x > 1 ? 'hearts' : t}</span>`).join('')}<a class="link" href="#body">Body log and cycle</a>${Object.keys(S.body).length ? btn('quiet', '', shy ? 'Show body notes here' : 'Hide body notes here') : ''}</div><div class="duo" style="margin-top:22px">${L <= T ? btn('letter', cal, 'Open ' + mname(cal) + '’s letter') : `<a class="link" href="#letters" style="text-decoration:none">${mname(cal)}’s letter opens ${until(L)}</a>`}<a class="link" href="#days" style="text-decoration:none">Fill in a whole week</a></div>`,
  );
}
Object.assign(A, {
  tickplan(v, b) {
    const t = b.dataset.t,
      T = now();
    if (t === 'hab') {
      cur = T;
      edit(T, (d) => {
        d.h[v] = 1;
        if (d.energy === 'rest') d.energy = '';
      });
      toast(S.habits[v].name + ' is lit', () => edit(T, (d) => (d.h[v] = 0)));
    } else if (t === 'step') A.didstep();
    else {
      const o = S.tasks[v];
      put('tasks', v, { ...o, done: T });
      toast('Done. One less thing', () => put('tasks', v, o));
    }
  },
  light(v) {
    edit(now(), (d) => (d.plan = { ...d.plan, en: +v, ea: nowM() }));
  },
  needs(v) {
    const g = structuredClone(tg());
    g.p[0].e = +v;
    put('journal', '_tangle', g);
  },
  skipit(v) {
    const o = S.days[now()];
    if (edit(now(), (d) => (d.plan = { ...d.plan, skip: [...(d.plan?.skip || []), v] })))
      toast(v === '_rest' ? 'Straight in, then' : 'Set aside for today', () =>
        put('days', now(), o || null),
      );
  },
  unskip(v) {
    edit(now(), (d) => (d.plan = { ...d.plan, skip: (d.plan?.skip || []).filter((x) => x !== v) }));
  },
  postpone(v) {
    const o = S.tasks[v];
    put('tasks', v, { ...o, date: '' });
    toast('Kept for another day', () => put('tasks', v, o));
  },
  totoday(v) {
    put('tasks', v, { ...S.tasks[v], date: now() });
  },
  untask(v) {
    const o = { ...S.tasks[v] };
    delete o.done;
    put('tasks', v, o);
  },
  task(v) {
    const k = S.tasks[v];
    form(
      'Edit',
      [
        ['text', 'What', 'text', k.text, 'required maxlength="120"'],
        [
          'min',
          'How long, in minutes',
          'number',
          k.min || 15,
          'min="1" max="600" inputmode="numeric"',
        ],
        [
          'need',
          'How much energy does it need?',
          'sel',
          String(k.need || needT(k.text)),
          [
            ['1', 'A little'],
            ['2', 'Some'],
            ['3', 'A lot'],
          ],
        ],
        [
          'must',
          'Can it slip?',
          'sel',
          k.must ? 'y' : 'n',
          [
            ['n', 'It can wait if today is full'],
            ['y', 'It must happen today'],
          ],
        ],
      ],
      (r) =>
        put('tasks', v, {
          ...k,
          text: r.text,
          min: Math.max(1, +r.min || 15),
          need: +r.need,
          must: r.must === 'y',
        }),
      () => remove('tasks', v, 'Removed'),
    );
  },
  busy(v) {
    const k = S.tasks[v] || {},
      h = (m) =>
        m == null
          ? ''
          : String(Math.floor(m / 60) % 24).padStart(2, '0') +
            ':' +
            String(m % 60).padStart(2, '0'),
      p = (s, lo) => {
        const [a, b] = s.split(':').map(Number),
          m = a * 60 + b;
        return m < lo ? m + 1440 : m;
      };
    form(
      v ? 'Busy time' : 'When are you busy?',
      [
        [
          'text',
          'What is it?',
          'text',
          k.text,
          'required maxlength="60" placeholder="Dinner, office, a call"',
        ],
        ['from', 'From', 'time', h(k.from), 'required'],
        ['to', 'Until', 'time', h(k.to), 'required'],
        [
          'rep',
          'How often?',
          'sel',
          k.rep || 'no',
          [
            ['no', 'Just today'],
            ['week', 'Every weekday'],
            ['all', 'Every day'],
          ],
        ],
      ],
      (r) => {
        const f = p(r.from, 0),
          t = p(r.to, f);
        return put('tasks', v || id(), {
          kind: 'busy',
          text: r.text,
          from: f,
          to: t,
          rep: r.rep,
          date: r.rep === 'no' ? now() : '',
        });
      },
      v && (() => remove('tasks', v, 'Removed')),
    );
  },
  untangle() {
    const t = $('mess').value.trim(),
      p = threads(t);
    if (!p.length) {
      $('mess').focus();
      return toast('Write anything first');
    }
    if (put('journal', '_tangle', { p, n: p.length })) {
      $('mess').value = '';
      scrollTo(0, 0);
    }
  },
  retangle() {
    const o = S.journal._tangle;
    put('journal', '_tangle', null);
    if (o?.p?.length) toast('Cleared', () => put('journal', '_tangle', o));
  },
  place(v, b) {
    const g = structuredClone(tg()),
      x = g.p.splice(+v, 1)[0],
      w = b.dataset.w,
      old = S.journal._tangle;
    if (!x || !put('journal', '_tangle', g)) return;
    if (w === 't' || w === 'l')
      put('tasks', id(), {
        text: x.t,
        min: x.m,
        need: x.e || needT(x.t),
        date: w === 't' ? now() : '',
        at: Date.now(),
      });
    else if (w === 'j')
      edit(now(), (d) => (d.note = (d.note ? d.note.trimEnd() + '\n' : '') + x.t));
    else toast('Gone with the water', () => put('journal', '_tangle', old));
  },
  deco(v, b) {
    const mine = b.id === 'dec1' ? 'page' : 'journal';
    deco = view !== mine || !deco;
    view = mine;
    sel = -1;
    fresh_ = -1;
    draw();
  },
  tab(v) {
    tab = v;
    draw();
  },
  leaf(v) {
    if (deco) return;
    cur = v;
    to('page');
  },
  stick(v) {
    const sh = $(view === 'journal' ? 'sh2' : 'sh1'),
      r = sh.getBoundingClientRect(),
      y = Math.max(
        0.15,
        Math.min(
          r.height / r.width - 0.12,
          (innerHeight * 0.36 - r.top) / r.width + (Math.random() - 0.5) * 0.16,
        ),
      );
    fresh_ = stick(pkey()).length;
    if (fresh_ >= 60) return toast('This page is full');
    sel = fresh_;
    saveSt((L) =>
      L.push({
        i: v,
        x: +(0.3 + Math.random() * 0.4).toFixed(3),
        y: +y.toFixed(3),
        s: 1,
        r: Math.round((Math.random() - 0.5) * 24),
      }),
    );
  },
  tweak(v) {
    fresh_ = -1;
    if (v === 'x') {
      const k = pkey(),
        o = S.journal[k];
      saveSt((L) => L.splice(sel, 1));
      sel = -1;
      return toast('Peeled off', () => put('journal', k, o));
    }
    saveSt((L) => {
      const q = L[sel];
      if (!q) return;
      if (v === 's+') q.s = Math.min(3, +(q.s * 1.2).toFixed(2));
      if (v === 's-') q.s = Math.max(0.4, +(q.s / 1.2).toFixed(2));
      if (v === 'r+') q.r += 15;
      if (v === 'r-') q.r -= 15;
      if (v === 'top') {
        L.push(L.splice(sel, 1)[0]);
        sel = L.length - 1;
      }
    });
  },
});
$('jnote').addEventListener('input', () => {
  grow_();
  clearTimeout(noteT);
  noteT = setTimeout(saveNote, 900);
});
$('jnote').addEventListener('blur', saveNote);
try {
  $('mess').value = localStorage.getItem('mess') || '';
} catch {}
$('mess').addEventListener('input', () => {
  try {
    localStorage.setItem('mess', $('mess').value);
  } catch {}
});
const ST = {
  welcome: ['hello', () => drawHello()],
  plan: ['plan', drawPlan],
  tangle: ['tangle', drawTangle],
  page: ['leaf', drawLeaf],
  journal: ['month', drawMonth],
};
let turned = '';
function statics() {
  const both = spread();
  for (const k in ST)
    $(ST[k][0]).hidden = !(view === k || (both && (k === 'journal' || k === 'page')));
  $('page').classList.toggle('spread', both);
  if (ST[view]) {
    if (off || ready()) {
      if (both) {
        if (view === 'page' && turned !== cur) cal = cur.slice(0, 7);
        turned = cur;
        drawMonth();
        drawLeaf();
      } else ST[view][1]();
    }
  } else deco = false;
  tray();
}
