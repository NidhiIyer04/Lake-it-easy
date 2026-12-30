/* ---------- the bookshelf ---------- */
const BK = [
    ['#a4503f', '#ffe9c4'],
    ['#2f6a70', '#f7e6c0'],
    ['#e0a84f', '#43291f'],
    ['#5d7f5e', '#fbeccb'],
    ['#7c4b6b', '#f9dfd2'],
    ['#e6d3ab', '#3f4a48'],
    ['#1f3f4c', '#f2c98a'],
    ['#c98091', '#3b2028'],
    ['#6c8fa0', '#fff3dc'],
  ],
  bkc = (b) => BK[Math.floor(hash('bk' + b.title) * BK.length)],
  bkv = (b) => {
    const [c, t] = bkc(b);
    return `--c:${c};--t:${t}`;
  };
const coverArt = (b) => {
  const h = hash('ca' + b.title),
    [c, t] = bkc(b),
    k = Math.floor(h * 3);
  return `<svg viewBox="0 0 118 168" aria-hidden="true"><g fill="${t}" opacity=".28">${k === 0 ? '<path d="M0 118Q34 92 62 112T118 100V168H0z"/><circle cx="84" cy="86" r="13"/>' : k === 1 ? [0, 1, 2, 3].map((i) => `<rect x="${24 + i * 22}" y="${92 + ((i * 37) % 19)}" width="16" height="${76 - ((i * 37) % 19)}"/>`).join('') : '<circle cx="68" cy="112" r="30"/><circle cx="68" cy="112" r="20" fill="' + c + '"/><circle cx="68" cy="112" r="9"/>'}</g></svg>`;
};
function shelf() {
  const l = vals(S.books, (a, b) => (a.at || 0) - (b.at || 0)),
    now_ = l.filter((b) => b.status === 'now'),
    done_ = l
      .filter((b) => b.status === 'done')
      .sort((a, b) => ((a.finished || '') < (b.finished || '') ? -1 : 1)),
    next = l.filter((b) => b.status === 'next'),
    y = now().slice(0, 4),
    n = done_.filter((b) => (b.finished || '').startsWith(y)).length,
    room = Math.min(innerWidth - 48, 632) - 24,
    dk = (k, c = '') => `<div class="dk ${c}">${sv(k)}</div>`;
  const spn = (b, i, e) => {
    const w = Math.round(
        Math.max(
          b.title.length > 32 ? 58 : b.title.length > 14 ? 44 : 0,
          b.pages ? Math.max(30, Math.min(50, 24 + b.pages / 22)) : 32 + hash('w' + b.title) * 13,
        ),
      ),
      h = Math.round(138 + hash('h' + b.title) * 26);
    return [
      w + 3 + (e ? 18 : 0),
      `<button class="spn ${e ? 'lean' : ''}" id="b-${esc(b.id)}" data-a="book" data-v="${esc(b.id)}" style="${bkv(b)};--w:${w}px;--h:${h}px" aria-label="${esc(b.title)}, finished"><span>${esc(b.title)}</span></button>`,
    ];
  };
  const D3 = ['cat', 'flower', 'owl', 'chai', 'lantern', 'boat'],
    rows_ = [];
  let r = [],
    u = 0;
  done_.forEach((b, i) => {
    const [w, s] = spn(b, i, i === done_.length - 1 && done_.length > 2);
    if (u + w > room - 74) {
      rows_.push(r);
      r = [];
      u = 0;
    }
    r.push(s);
    u += w;
  });
  if (r.length) rows_.push(r);
  const lights = `<svg class="fl" viewBox="0 0 360 46" preserveAspectRatio="none" aria-hidden="true"><path d="M14 30Q60 8 100 20T190 14T280 22T346 30" fill="none" stroke="#c9a27a" stroke-width="1.200"/>${[
    [34, 21],
    [66, 15],
    [100, 20],
    [134, 20],
    [168, 15],
    [204, 14],
    [240, 19],
    [276, 22],
    [312, 24],
  ]
    .map(
      ([x, z]) =>
        `<circle cx="${x}" cy="${z + 5}" r="9" fill="#ffcf82" opacity=".22"/><circle cx="${x}" cy="${z + 5}" r="3.200" fill="#ffe7b4"/>`,
    )
    .join('')}</svg>`;
  const cover = (b) => {
    const p = b.pages ? Math.min(1, (b.page || 0) / b.pages) : 0;
    return `<div class="row_"><button class="cov" id="b-${esc(b.id)}" data-a="book" data-v="${esc(b.id)}" style="${bkv(b)}" aria-label="${esc(b.title)}, details">${coverArt(b)}<b>${esc(b.title)}</b><small>${esc(b.author)}</small><u style="--p:${Math.round(26 + p * 142)}px"></u></button><div class="nowb"><p>${b.page ? `Page ${b.page}${b.pages ? ' of ' + b.pages : ''}` : 'Just opened'}</p>${btn('page', b.id, b.page ? 'I read more' : "I'm on page…")}${btn('finish', b.id, 'I finished it')}</div></div>`;
  };
  return `<h1>Bookshelf</h1><p class="soft">${n ? `${pl(n, 'book')} finished in ${y}, out of the ${set().bookGoal || 12} you hoped for.` : `Room for ${set().bookGoal || 12} this year. No rush.`}</p><div class="case">${lights}${now_.length ? now_.map(cover).join('') : `<div class="row_"><p class="gap_">Nothing open right now. Pull one up from the pile below.</p>${dk('lantern', 'sp_')}</div>`}<span class="plaque">Reading</span>
 ${rows_.length ? rows_.map((q, i) => `<div class="row_">${q.join('')}${dk(D3[i % 6], 'sp_')}</div>`).join('') : `<div class="row_"><p class="gap_">${now_.length ? esc(now_[0].title) + ' could be the first one here.' : 'Finished books line up here.'}</p>${dk('cat', 'sp_')}</div>`}<span class="plaque">Finished</span>
 <div class="row_">${
   next.length
     ? `<div class="pile">${next
         .slice(-4)
         .reverse()
         .map(
           (b, i) =>
             `<button class="flat" id="b-${esc(b.id)}" data-a="book" data-v="${esc(b.id)}" style="${bkv(b)};--w:${Math.round(150 + hash('fl' + b.title) * 36)}px;--x:${Math.round((hash('fx' + b.title) - 0.5) * 14)}px">${esc(b.title)}</button>`,
         )
         .join('')}</div>`
     : '<p class="gap_">What do you want to read after this?</p>'
 }<button class="newb sp_" id="book-" data-a="book" data-v="" aria-label="Add a book">+</button>${dk('teapot')}</div><span class="plaque">Next</span></div>
 ${next.length && !now_.length ? `<p style="margin-top:18px">${btn('startbook', next[0].id, 'Start ' + esc(next[0].title))}</p>` : ''}${next.length > 4 ? `<div class="part"><h2>Further down the pile</h2>${rows(next.slice(0, -4).map((b) => [esc(b.title) + sub(esc(b.author)), btn('book', b.id, 'Open')]))}</div>` : ''}<p style="margin-top:18px">${btn('book', '', 'Add a book')}</p>`;
}
A.finish = (v) => {
  const b = S.books[v];
  if (put('books', v, { ...b, status: 'done', finished: now(), page: b.pages || b.page || 0 })) {
    release();
    toast('Onto the shelf', () => put('books', v, b));
  }
};
{
  const p = A.page;
  A.page = (v) => {
    p(v);
    const h = $('ff').onsubmit;
    $('ff').onsubmit = (e) => {
      const was = S.books[v]?.page || 0;
      h(e);
      const b = S.books[v];
      if (
        b &&
        b.page > was &&
        S.habits.read &&
        !S.habits.read.gone &&
        !val({ id: 'read' }, now())
      ) {
        edit(now(), (d) => {
          d.h.read = 1;
          if (d.energy === 'rest') d.energy = '';
        });
        toast('Your library is lit for today');
      }
    };
  };
}
