/* ---------- rooms: four places with a look of their own, opened from the drawer ---------- */
/* background, bar, soft text and lines, then what draws the room */
const ROOMS = {
  dawdle: [['#141b4d', '#0c1136', '#b9c0ee', '#38427f'], () => dawdleRoom()],
  move: [['#fff4e6', '#2b1b3d', '#d9cbe6', '#e6cdb4'], () => moveRoom()],
  watch: [['#3b0d1c', '#25060f', '#e8bcc4', '#6b2436'], () => watchRoom()],
  post: [['#f3ead7', '#1d3557', '#c3d3e6', '#d3c3a2'], () => postRoom()],
};
function drawRoom() {
  const r = $('room');
  if (r.className !== view) {
    r.className = view;
    r.removeAttribute('style');
    html('inroom', '');
  }
  if (!off && !ready()) return html('inroom', '<p class="wait">Opening the door…</p>');
  const h = ROOMS[view][1]();
  if (h !== undefined) html('inroom', h);
  if (view === 'move' && !mvraf && !still.matches) mvraf = requestAnimationFrame(moveLoop);
}
const DOORS = [
  [
    'dawdle',
    'Dawdle',
    'Small games',
    '<path d="M0 0h160v110H0z" fill="#1c2566"/><g fill="#fff3dd"><circle cx="18" cy="16" r="1.5"/><circle cx="52" cy="9" r="1"/><circle cx="142" cy="22" r="1.500"/></g><path d="M34 110V34h92v76z" fill="#f2849c"/><path d="M28 34h104l-8-10H36z" fill="#fff3dd"/><g><path d="M42 42h22v18H42z" fill="#ffd35c"/><path d="M69 42h22v18H69z" fill="#2e3a86"/><path d="M96 42h22v18H96z" fill="#8fe0c8"/><path d="M42 66h22v18H42z" fill="#2e3a86"/><path d="M69 66h22v18H69z" fill="#ffb27a"/><path d="M96 66h22v18H96z" fill="#ffd35c"/></g><path d="M70 110V92h20v18z" fill="#7b2f58"/><circle cx="53" cy="52" r="5" fill="#7b2f58"/><circle cx="80" cy="76" r="5" fill="#7b2f58"/>',
  ],
  [
    'move',
    'Move',
    'One gentle session',
    '<path d="M0 0h160v110H0z" fill="#ffb27a"/><circle cx="112" cy="44" r="26" fill="#fff0c2"/><path d="M0 92h160v18H0z" fill="#e0705a"/><path d="M34 90h92" stroke="#8fd0c3" stroke-width="7" stroke-linecap="round"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M50 82h28V56" stroke="#43327a" stroke-width="10"/><path d="M78 56L104 48" stroke="#ef5d60" stroke-width="14"/><path d="M104 50v32" stroke="#e0a074" stroke-width="7"/></g><circle cx="118" cy="42" r="9" fill="#3a2030"/><circle cx="120" cy="44" r="7" fill="#e6a87c"/>',
  ],
  [
    'watch',
    'Watch',
    'Something for your mood',
    '<path d="M0 0h160v110H0z" fill="#7a1730"/><path d="M34 20h92v52H34z" fill="#fff3dd"/><path d="M0 0h26q6 60-26 100zM160 0h-26q-6 60 26 100z" fill="#c4304c"/><path d="M0 0h160v12q-13 12-27 0-13 12-26 0-13 12-27 0-13 12-27 0-13 12-26 0-13 12-27 0z" fill="#f0b43c"/><path d="M70 34l22 12-22 12z" fill="#7a1730"/><g fill="#25060f"><path d="M30 110q0-20 14-20t14 20zM64 110q0-24 16-24t16 24zM102 110q0-20 14-20t14 20z"/></g>',
  ],
  [
    'post',
    'Post office',
    'Applications',
    '<path d="M0 0h160v110H0z" fill="#bcd9ea"/><path d="M0 88h160v22H0z" fill="#8bb58a"/><path d="M52 100V48a26 26 0 0 1 52 0v52z" fill="#d6413f"/><path d="M52 60h52v6H52z" fill="#a82f35"/><path d="M62 42h32v7H62z" fill="#4d1418"/><path d="M66 74h24v16H66z" fill="#fff3dd"/><g transform="rotate(-12 124 40)"><path d="M104 28h42v27h-42z" fill="#fffaf0"/><path d="M104 28l21 15 21-15" fill="none" stroke="#1d3557" stroke-width="2.500"/></g>',
  ],
];
// the same four, as small round signs beside the lake
const CROP = {
  dawdle: '30 14 100 96',
  move: '38 14 96 96',
  watch: '30 0 100 100',
  post: '44 12 96 96',
};
const dock = () =>
  DOORS.map(
    ([k, t, , d]) =>
      `<a id="dk-${k}" href="#${k}" aria-label="${t}" title="${t}"><svg viewBox="${CROP[k]}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${d}</svg><span aria-hidden="true">${t}</span></a>`,
  ).join('');
const doors = () =>
  `<div class="doors">${DOORS.map(([k, t, s, d]) => `<a id="door-${k}" href="#${k}"><svg viewBox="0 0 160 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${d}</svg><span><b>${t}</b><small>${s}</small></span></a>`).join('')}</div>`;

let hotel = null;
function dawdleRoom() {
  const box = $('inroom');
  if (box._h !== 'hotel') {
    box._h = 'hotel';
    hotel = null;
    box.innerHTML = '<p class="wait">Finding your key…</p>';
    fetchDawdle().then(
      () => {
        if (view !== 'dawdle') return;
        box.innerHTML = '';
        const root = box.appendChild(document.createElement('div')).attachShadow({ mode: 'open' });
        root.innerHTML = window.DAWDLE.page;
        hotel = window.openDawdle(root, {
          read: () => S.settings.dawdle,
          write: (v) => put('settings', 'dawdle', v),
          link: () => (window.claude ? '' : '\n' + location.href.split('#')[0] + '#dawdle'),
        });
      },
      () => {
        box._h = '';
        box.innerHTML =
          '<p class="wait">The hotel couldn’t open. Check your connection and try again.</p>';
      },
    );
  } else if (hotel && dawdleRoom.at !== location.hash) hotel();
  dawdleRoom.at = location.hash;
}
/* the hotel is the biggest room, so it is only downloaded when someone goes in */
const fetchDawdle = () =>
  window.openDawdle
    ? Promise.resolve()
    : new Promise((ok, no) => {
        const s = document.createElement('script');
        s.src = document.querySelector('meta[name=dawdle]')?.content;
        s.onload = ok;
        s.onerror = () => {
          s.remove();
          no();
        };
        document.head.append(s);
      });
