/* ---------- dialog, toast ---------- */
let tt = 0,
  bt = 0,
  noteT = 0;
function sheet(t, h) {
  $('dt').textContent = t;
  $('db').innerHTML = h;
  if (!$('dlg').open) $('dlg').showModal();
}
$('dlg').addEventListener('close', () => clearTimeout(bt));
$('dlg').addEventListener('click', (e) => {
  if (e.target === $('dlg')) $('dlg').close();
});
function toast(t, undo) {
  const e = $('toast');
  e.textContent = t;
  e.hidden = false;
  clearTimeout(tt);
  if (undo) {
    const b = document.createElement('button');
    b.textContent = 'Undo';
    b.onclick = () => {
      undo();
      e.hidden = true;
    };
    e.append(b);
  }
  tt = setTimeout(() => (e.hidden = true), undo ? 7000 : 2600);
}
function form(title, fs, save, del) {
  sheet(
    title,
    `<form id="ff">${fs.map(([n, l, ty, v, o]) => `<label for="f-${n}">${l}</label>` + (ty === 'area' ? `<textarea id="f-${n}" rows="5">${esc(v)}</textarea>` : ty === 'sel' ? `<select id="f-${n}">${o.map(([a, b]) => `<option value="${a}" ${a === v ? 'selected' : ''}>${b}</option>`).join('')}</select>` : `<input id="f-${n}" type="${ty}" value="${esc(v)}" ${o || ''}>`)).join('')}<button class="go" style="margin-top:22px">Save</button>${del ? '<button type="button" class="link" id="fdel">Remove</button>' : ''}</form>`,
  );
  $('ff').onsubmit = (e) => {
    e.preventDefault();
    const r = {};
    for (const [n] of fs) r[n] = $('f-' + n).value.trim();
    if (save(r) !== false) $('dlg').close();
  };
  if (del)
    $('fdel').onclick = () => {
      del();
      $('dlg').close();
    };
}
function remove(c, i, t) {
  const o = S[c][i];
  if (o && put(c, i, null)) toast(t || 'Removed', () => put(c, i, o));
}
function breathe() {
  sheet(
    'Breathe',
    '<div id="moon">Ready</div><p class="soft" id="bleft" style="text-align:center">In for 4, out for 6, for one minute</p>',
  );
  clearTimeout(bt);
  const end = Date.now() + 6e4,
    m = $('moon');
  let inn = false;
  const go = () => {
    if (!$('dlg').open) return;
    if (Date.now() >= end && !inn) {
      m.textContent = 'Goodnight';
      $('bleft').textContent = 'That was enough.';
      return;
    }
    inn = !inn;
    const s = inn ? 4 : 6;
    m.style.transition = 'transform ' + s + 's ease-in-out';
    m.style.transform = 'scale(' + (inn ? 1.35 : 0.8) + ')';
    m.textContent = inn ? 'In' : 'Out';
    bt = setTimeout(go, s * 1000);
  };
  bt = setTimeout(go, 1200);
}
