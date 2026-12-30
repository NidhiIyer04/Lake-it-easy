/* ---------- vision windows: dawn comes up as steps are done ---------- */
/* night sky from top to horizon, then the same sky at dawn */
const DAWNS = [
  ['#2a1f5c', '#5b4496', '#c98bb0', '#8fa9e8', '#e8c6e0', '#ffe0b8'],
  ['#16404b', '#3c7f86', '#9cc7a0', '#86c9c6', '#d6e8c0', '#ffe3a8'],
  ['#4a1f4a', '#94426a', '#f09a7a', '#f2a5b5', '#ffcfb0', '#fff0c0'],
  ['#1b2f66', '#3f6bb0', '#e8b26a', '#7fbdf0', '#cfe6ea', '#ffe7a6'],
  ['#3a2350', '#a0563f', '#f0b04e', '#f7a86a', '#ffd48a', '#fff3c4'],
];
let wn = 0;
function win(g) {
  const s = g.steps || [],
    t = s.length ? s.filter((x) => x.d).length / s.length : 0,
    n = 'w' + wn++,
    k0 = Math.floor(hash(g.id + 'hue') * DAWNS.length),
    [d1, d2, d3, l1, l2, l3] = DAWNS[g.order > 0 && g.order < 99 ? g.order % DAWNS.length : k0],
    A = mix(d1, l1, t),
    B = mix(d2, l2, t),
    C = mix(d3, l3, t),
    h1 = mix('#2d5f66', '#93b5a4', t),
    h2 = mix('#1c4852', '#5d8f88', t),
    h3 = mix('#0f303a', '#2c5f66', t),
    lp = '#ffd999',
    cr = '#fbf0d8';
  const K =
    ['job', 'tech', 'drive', 'rooms', 'strong', 'calm', 'spark', 'home'].find((k) => g.id === k) ||
    [
      ['job', /job|work|career|interview|offer/i],
      ['tech', /tech|build|project|code|learn/i],
      ['drive', /driv|car|travel|trip/i],
      ['rooms', /event|room|people|hack|meet/i],
      ['strong', /strong|fit|run|body|health|confid/i],
      ['home', /family|home|help/i],
      ['calm', /friend|calm|relat/i],
      ['spark', /spark|hobb|creat|art|read|magic/i],
    ].find((x) => x[1].test(g.title))?.[0] ||
    'boat';
  const V = {
    job: `<path d="M-5 210V168Q80 128 165 168V210Z" fill="${h3}"/><path d="M62 150V92a18 18 0 0 1 36 0V150Z" fill="${cr}"/><path d="M62 150V92a18 18 0 0 1 36 0V150Z" fill="${lp}" opacity=".75"/><path d="M62 150V76L44 84V160Z" fill="${mix('#7a4f45', '#a8685a', t)}"/><circle cx="48" cy="122" r="1.800" fill="${lp}"/><path d="M62 150H98L132 210H26Z" fill="${lp}" opacity=".3"/>`,
    tech: `<path d="M-5 210V172Q60 140 165 176V210Z" fill="${h3}"/><path d="M50 158l12-34 5 34M66 158l-4-34" stroke="${h3}" stroke-width="3" fill="none"/><path d="M40 134L84 106l5 9-44 27z" fill="${mix('#7fa8a4', '#f0e3c4', 0.4)}"/><path d="M82 103l8 14 6-4-8-14z" fill="${lp}"/><path d="M126 70l-13 15 12-3 2 11 9-21z" fill="${cr}"/><path d="M116 92Q104 108 110 124" stroke="${cr}" stroke-dasharray="2 5" fill="none"/>`,
    drive: `<path d="M-5 210V150Q40 128 80 142T165 136V210Z" fill="${h2}"/><path d="M-5 210V176Q80 150 165 176V210Z" fill="${h3}"/><path d="M40 210Q92 186 78 168T94 141L97 141Q90 154 98 168T96 210Z" fill="${mix('#6e8f8b', '#f2e2c0', 0.45)}"/><path d="M66 186q1-9 6-9h10q5 0 6 9z" fill="${cr}"/><rect x="62" y="185" width="30" height="9" rx="3" fill="#cf7f62"/><circle cx="67" cy="189" r="2" fill="${lp}"/><circle cx="87" cy="189" r="2" fill="${lp}"/><rect x="65" y="193" width="5" height="4" fill="#0d2831"/><rect x="84" y="193" width="5" height="4" fill="#0d2831"/>`,
    rooms: `<path d="M-5 210V170H165V210Z" fill="${h3}"/><path d="M20 172V134L80 96l60 38v38z" fill="${mix(cr, h1, 0.35)}"/><path d="M12 138L80 92l68 46-12 5H24z" fill="${mix('#b86f5a', h2, 0.25)}"/><path d="M50 172v-22a14 14 0 0 1 28 0v22zM84 172v-22a14 14 0 0 1 28 0v22z" fill="${lp}"/><g fill="${h3}"><circle cx="60" cy="157" r="3.500"/><path d="M55 174q0-13 5-13t5 13z"/><circle cx="94" cy="157" r="3.500"/><path d="M89 174q0-13 5-13t5 13z"/><circle cx="104" cy="159" r="3"/><path d="M100 174q0-11 4-11t4 11z"/></g><path d="M0 116Q40 136 80 112T160 116" stroke="${h3}" fill="none"/>${[14, 34, 54, 106, 126, 146].map((x, i) => `<circle cx="${x}" cy="${[121, 125, 122, 114, 114, 115][i]}" r="2.600" fill="${lp}"/>`).join('')}`,
    strong: `<path d="M-5 210L58 92l24 38 14-20 69 100z" fill="${h2}"/><path d="M58 92l24 38-14-8-9 10-9-10-9 6z" fill="${cr}" opacity=".85"/><path d="M-5 210V186Q80 166 165 190V210Z" fill="${h3}"/><path d="M88 178Q60 168 78 156T66 134" stroke="${lp}" stroke-width="2" stroke-dasharray="1 6" stroke-linecap="round" fill="none"/><path d="M58 92V74l12 5-12 5" fill="#cf7f62" stroke="${cr}"/>`,
    calm: `<path d="M-5 210V150H165V210Z" fill="${h2}"/><path d="M-5 210V180Q80 164 165 180V210Z" fill="${h3}"/><path d="M126 184q-2-44 8-64" stroke="${h3}" stroke-width="7" fill="none"/><g fill="${mix('#3f7a70', '#8fb594', t)}"><circle cx="134" cy="96" r="25"/><circle cx="112" cy="106" r="18"/><circle cx="154" cy="112" r="20"/></g><path d="M112 118v18" stroke="${cr}"/><circle cx="112" cy="140" r="5" fill="${lp}"/><g stroke="${cr}" stroke-width="2.600" fill="none" stroke-linecap="round"><path d="M38 158l4 16h14M44 174l-3 12M55 174l2 12M96 158l-4 16H78M90 174l3 12M79 174l-2 12"/><path d="M62 172h10M67 172v13"/></g>`,
    spark: `<path d="M-5 210V172H165V210Z" fill="${h3}"/><g transform="translate(0 4)"><rect x="24" y="156" width="50" height="11" fill="#cf7f62"/><rect x="29" y="146" width="44" height="10" fill="${mix('#5f8d85', '#a8c4aa', t)}"/><rect x="22" y="137" width="48" height="9" fill="${cr}"/><path d="M96 168l-4-24h26l-4 24z" fill="${cr}"/><path d="M100 144l-8-34M105 144l1-42M110 144l10-32" stroke="${mix('#7a5a48', '#b98a62', t)}" stroke-width="2.600"/><path d="M92 111q-7-8-3-16 7 6 6 15zM103 103q-4-9 3-17 5 9 3 17zM117 113q1-9 9-13 1 9-5 15z" fill="${lp}"/><circle cx="46" cy="124" r="24" fill="${lp}" opacity=".22"/><rect x="42" y="122" width="9" height="15" fill="#fbf0d8"/><path d="M46.500 107q6 9 0 14-6-5 0-14z" fill="${lp}"/></g>`,
    home: `<path d="M-5 210V170Q80 152 165 170V210Z" fill="${h3}"/><path d="M38 172V126h74v46z" fill="${mix(cr, h1, 0.3)}"/><path d="M28 128L75 92l47 36z" fill="${mix('#b86f5a', h2, 0.3)}"/><path d="M97 106V88h9v26z" fill="${h2}"/><circle cx="75" cy="150" r="40" fill="${lp}" opacity=".16"/><path d="M48 138h22v18H48zM82 172v-26a8 8 0 0 1 16 0v26z" fill="${lp}"/><g fill="${h3}"><circle cx="55" cy="148" r="3"/><path d="M50 156q0-6 5-6t5 6z"/><circle cx="63" cy="149" r="2.600"/><path d="M59 156q0-5 4-5t4 5z"/></g><g fill="${cr}"><circle cx="118" cy="158" r="3.600"/><path d="M113 178q0-16 5-16t5 16z"/><circle cx="130" cy="162" r="3"/><path d="M126 178q0-13 4-13t4 13z"/></g><path d="M123 168l4 1" stroke="${cr}" stroke-width="2"/>`,
    boat: `<path d="M-5 210V152H165V210Z" fill="${h2}"/><path d="M80 126v34H56zM80 126l24 34H80z" fill="${cr}"/><path d="M42 160h76l-14 16H56z" fill="${lp}"/>`,
  }[K];
  return `<svg viewBox="0 0 160 210" aria-hidden="true"><defs><linearGradient id="${n}" x2="0" y2="1"><stop stop-color="${A}"/><stop offset=".45" stop-color="${B}"/><stop offset=".8" stop-color="${C}"/></linearGradient><clipPath id="${n}c"><path d="M0 210V80A80 80 0 0 1 160 80V210Z"/></clipPath><radialGradient id="${n}g"><stop stop-color="#fff0c8" stop-opacity=".8"/><stop offset="1" stop-color="#fff0c8" stop-opacity="0"/></radialGradient></defs><g clip-path="url(#${n}c)"><rect width="160" height="210" fill="url(#${n})"/>${Array.from({ length: 16 }, (_, i) => `<circle cx="${(hash(g.id + 'x' + i) * 160).toFixed()}" cy="${(hash(g.id + 'y' + i) * 95 + 5).toFixed()}" r="1" fill="#fff6dc" opacity="${((1 - t) * 0.8).toFixed(2)}"/>`).join('')}<circle cx="106" cy="${156 - t * 96}" r="62" fill="url(#${n}g)" opacity="${0.3 + t * 0.7}"/><circle cx="106" cy="${156 - t * 96}" r="15" fill="#fff3d3"/><path d="M-5 210V138Q30 112 70 132T165 118V210Z" fill="${h1}"/>${V}</g></svg>`;
}
