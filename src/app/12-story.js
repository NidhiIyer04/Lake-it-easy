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
    frame(last);
    const p = pal(),
      hh = 1180,
      k = hh / cv.height,
      w = Math.min(cv.width, 1080 / k),
      x = Math.max(0, Math.min(cv.width - w, W * R * (mxp() > 0.5 ? 0.4 : 0.6) - w / 2)),
      kk = 1080 / w,
      h2 = cv.height * kk,
      y0 = 1920 - h2 - 260;
    g.fillStyle = p.s[0];
    g.fillRect(0, 0, 1080, 1920);
    if (p.st)
      for (let i = 0; i < 150; i++) {
        g.globalAlpha = 0.2 + hash('zs' + i) * 0.5;
        g.fillStyle = '#fff6dc';
        g.beginPath();
        g.arc(hash('zx' + i) * 1080, hash('zy' + i) * (y0 + 80), 1 + hash('zr' + i) * 1.5, 0, 7);
        g.fill();
      }
    g.globalAlpha = 1;
    const t = document.createElement('canvas');
    t.width = 1080;
    t.height = Math.round(h2);
    const q = t.getContext('2d');
    q.drawImage(cv, x, 0, w, cv.height, 0, 0, 1080, h2);
    q.globalCompositeOperation = 'destination-in';
    const f = q.createLinearGradient(0, 0, 0, 170);
    f.addColorStop(0, '#0000');
    f.addColorStop(1, '#000');
    q.fillStyle = f;
    q.fillRect(0, 0, 1080, h2);
    g.drawImage(t, 0, y0);
    g.fillStyle = '#12333c';
    g.fillRect(0, 1920 - 262, 1080, 262);
    const ink = pal().st ? '#fff8e6' : '#143a43';
    T(pretty(now()), 200, 72, undefined, ink);
    T(placeName(), 270, 38, D, ink);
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
    const ok = await saveBlob(pic.blob, 'lantern-lake-' + pic.v + '.png');
    $('svn').textContent = ok
      ? 'Saved.'
      : 'It wasn’t saved. You can press and hold the picture instead.';
  },
  keepspark() {
    const k = now();
    if (!S.sparks[k] && put('sparks', k, { text: spark(k).t, kind: spark(k).k, date: k }))
      toast('Kept in your drawer');
  },
});
VIEWS.sparks = () =>
  `<h1>Sparks I kept</h1>${Object.keys(S.sparks).length ? '' : '<p class="soft">Keep one some evening and it waits for you here.</p>'}${rows(vals(S.sparks, (a, b) => (a.date < b.date ? 1 : -1)).map((q) => [esc(q.text) + sub(KIND[q.kind] || ''), del('sparks', q.id)]))}`;
PARENT.sparks = 'drawer';
