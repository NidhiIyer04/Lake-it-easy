/* ---------- pictures for a story ---------- */
let pic = null;
async function story(v) {
  await Promise.all([
    document.fonts.load('400 90px "Gowun Batang"'),
    document.fonts.load('400 40px "Gowun Dodum"'),
  ]).catch(() => {});
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 1920;
  const g = c.getContext('2d'),
    T = (t, y, z, f = '"Gowun Batang",Georgia,serif', col = '#f6ecd6') => {
      g.font = z + 'px ' + f;
      while (g.measureText(t).width > 940 && z > 26) {
        z -= 3;
        g.font = z + 'px ' + f;
      }
      g.fillStyle = col;
      g.fillText(t, 540, y);
    },
    D = '"Gowun Dodum",sans-serif';
  g.textAlign = 'center';
  const cons = (m, x, y, k, big) => {
    const { P, of, ds } = shape(m);
    g.save();
    g.translate(x - 100 * k, y - 100 * k);
    g.scale(k, k);
    g.beginPath();
    P.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
    g.closePath();
    g.fillStyle = '#f4cc8d14';
    g.fill();
    g.strokeStyle = '#f4dcb0c0';
    g.lineWidth = big ? 0.7 : 1.3;
    g.stroke();
    ds.forEach((d, i) => {
      const q = P[of[i]],
        l = state(d) === 'lit';
      if (l) glow(g, q[0], q[1], big ? 8 : 7, '#f4cc8d', 0.6);
      g.fillStyle = l ? '#fff6dc' : '#8fb0ab';
      g.beginPath();
      g.arc(q[0], q[1], (l ? 2.3 : 1.2) * (big ? 1 : 1.2), 0, 7);
      g.fill();
    });
    g.restore();
  };
  if (v === 'tonight') {
    const p = pal(),
      ink = p.st ? '#fff8ee' : '#24224f';
    if (village) g.drawImage(village.picture(1080, 1920), 0, 0);
    else {
      const l = g.createLinearGradient(0, 0, 0, 1920);
      p.s.forEach((q, i) => l.addColorStop(i / 3, q));
      g.fillStyle = l;
      g.fillRect(0, 0, 1080, 1920);
    }
    T(pretty(now()), 190, 72, undefined, ink);
    T(placeName(), 256, 38, D, ink);
    fitScene();
  } else {
    const l = g.createLinearGradient(0, 0, 0, 1920);
    ['#0b2430', '#17434e', '#3f7277', '#d9c79c'].forEach((q, i) =>
      l.addColorStop([0, 0.5, 0.8, 1][i], q),
    );
    g.fillStyle = l;
    g.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < 240; i++) {
      g.globalAlpha = 0.15 + hash('st' + i) * 0.5;
      g.fillStyle = '#fff6dc';
      g.beginPath();
      g.arc(hash('sa' + i) * 1080, hash('sb' + i) * 1300, 0.8 + hash('sc' + i) * 1.5, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
    const H = (y, a, f, q, col) => {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(0, 1920);
      for (let x = 0; x <= 1080; x += 8)
        g.lineTo(
          x,
          y - a * Math.sin((x / 1080) * f + q) - a * 0.3 * Math.sin((x / 1080) * f * 2.3 + q),
        );
      g.lineTo(1080, 1920);
      g.fill();
    };
    H(1640, 60, 5, 1, '#4f7f80');
    H(1710, 46, 7, 3, '#2c5c64');
    H(1790, 30, 6, 5, '#12333c');
    if (v.length === 4) {
      T('My ' + v, 250, 110);
      for (let i = 0; i < 12; i++)
        cons(
          v + '-' + String(i + 1).padStart(2, '0'),
          200 + (i % 3) * 340,
          480 + Math.floor(i / 3) * 265,
          1.5,
        );
      const n = Object.keys(S.days).filter((k) => k.startsWith(v) && state(k) === 'lit').length;
      T(pl(n, 'day') + ' kept, one star each', 1530, 46, D);
    } else {
      const n = mdays(v).filter((k) => state(k) === 'lit').length;
      T(mname(v) + ' ' + v.slice(0, 4), 270, 104);
      cons(v, 540, 800, 4.9, true);
      T('It was ' + the(ZOO[secret(v)].n) + '.', 1330, 68);
      T(pl(n, 'day') + ' kept, one star each', 1410, 42, D);
    }
  }
  pic = {
    v,
    url: c.toDataURL('image/png'),
    blob: await new Promise((r) => c.toBlob(r, 'image/png')),
  };
  sheet(
    'For your story',
    `<img src="${pic.url}" alt="A tall picture of the lake or your constellation" style="display:block;width:min(56%,230px);margin:18px auto"><p class="soft sm" style="text-align:center">It shows no notes or habits, only stars and scenery.</p><button class="go" id="sv" data-a="savepic" style="margin:16px auto 0">Save the picture</button><p class="soft sm" id="svn" style="text-align:center;margin-top:10px"></p>`,
  );
}
/* The hosted artifact has its own way to save files; everywhere else a link does it. */
async function saveBlob(blob, filename) {
  if (window.claude?.use) {
    try {
      const d = await window.claude.use('downloads');
      await d.save({ filename, data: blob });
      return true;
    } catch {
      return false;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  return true;
}
Object.assign(A, {
  story,
  async savepic() {
    const ok = await saveBlob(pic.blob, 'lake-it-easy-' + pic.v + '.png');
    $('svn').textContent = ok
      ? 'Saved.'
      : 'It wasn’t saved. You can press and hold the picture instead.';
  },
  sparkkind(v) {
    sparkKind = v;
    draw();
    $('sparkt').focus();
  },
  sparkshelf(v) {
    shelfOf = v;
    draw();
  },
  addspark() {
    const text = $('sparkt').value.trim();
    if (!text) return $('sparkt').focus();
    if (
      put('sparks', id(), {
        text,
        kind: sparkKind,
        src: $('sparks_').value.trim(),
        date: cur,
        at: Date.now(),
      })
    ) {
      $('sparkt').value = $('sparks_').value = '';
      toast('In the jar');
    }
  },
  editspark(v) {
    const q = S.sparks[v];
    form(
      'Edit this spark',
      [
        [
          'kind',
          'What kind?',
          'sel',
          q.kind,
          [
            ...(MINE[q.kind] ? [] : [[q.kind, KIND[q.kind] || 'From the lake']]),
            ...Object.entries(MINE).map(([k, [t]]) => [k, t]),
          ],
        ],
        ['text', 'The spark', 'area', q.text],
        ['src', 'Where, who or a link', 'text', q.src || '', 'maxlength="300"'],
        ['date', 'Day', 'date', q.date, `required max="${now()}"`],
      ],
      (r) => !!r.text && put('sparks', v, { ...q, ...r }),
    );
  },
  keepspark() {
    const k = now();
    if (!S.sparks[k] && put('sparks', k, { text: spark(k).t, kind: spark(k).k, date: k }))
      toast('In the jar');
  },
});
PARENT.sparks = 'drawer';
VIEWS.sparks = () => {
  const all = jarful(),
    has = Object.keys(MINE).filter((k) => all.some((q) => q.kind === k)),
    list = shelfOf ? all.filter((q) => q.kind === shelfOf) : all;
  return `<div class="jarhead"><div aria-hidden="true">${jarSvg(all.length)}</div><div><h1>The spark jar</h1><p class="soft">${all.length ? pl(all.length, 'spark') + '. Good company on a dull day, and good stories to tell.' : 'Things you learnt, rabbit holes, ideas, quotes. They land here from the Today page.'}</p></div></div>${has.length > 1 ? `<div class="chips"><button id="sh-all" data-a="sparkshelf" data-v="" aria-pressed="${!shelfOf}">All</button>${has.map((k) => `<button id="sh-${k}" class="k-${k}" data-a="sparkshelf" data-v="${k}" aria-pressed="${shelfOf === k}">${MINE[k][0]}</button>`).join('')}</div>` : ''}<ul class="sparklist">${list.map((q) => sparkItem(q, sparkTools(q, `<span class="soft sm">${pretty(q.date)}</span>`))).join('')}</ul><p><a class="go" href="#home" style="text-decoration:none">Add one from today</a></p>`;
};
