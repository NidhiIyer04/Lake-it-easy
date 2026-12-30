const $ = (i) => document.getElementById(i),
  esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt() + ';');
const MON =
    'January February March April May June July August September October November December'.split(
      ' ',
    ),
  WD = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ');
const key = (d) =>
  d.getFullYear() +
  '-' +
  String(d.getMonth() + 1).padStart(2, '0') +
  '-' +
  String(d.getDate()).padStart(2, '0');
const dt = (k) => {
    const [a, b, c] = k.split('-').map(Number);
    return new Date(a, b - 1, c);
  },
  add = (k, n) => {
    const d = dt(k);
    d.setDate(d.getDate() + n);
    return key(d);
  },
  now = () => key(new Date());
const pretty = (k) => {
    const d = dt(k);
    return WD[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()];
  },
  gap_ = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const hash = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
};
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
  pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'),
  cap = (s) => s[0].toUpperCase() + s.slice(1);
const mix = (a, b, t) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

const TZ = (() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch {
      return '';
    }
  })(),
  MONSOON = /^Asia\/(Kolkata|Calcutta|Dhaka|Colombo|Kathmandu|Katmandu)$/.test(TZ),
  SOUTH =
    /^(Australia|Antarctica)\/|Auckland|Sao_Paulo|Buenos_Aires|Santiago|Montevideo|Johannesburg|Harare|Maputo/.test(
      TZ,
    );
const MONEY = ['INR', 'USD', 'EUR', 'GBP', 'AUD', 'CAD', 'SGD', 'AED', 'JPY'];
const curr = () => {
    const c = set().cur;
    return MONEY.includes(c)
      ? c
      : MONSOON
        ? 'INR'
        : TZ === 'Europe/London'
          ? 'GBP'
          : /^Europe\//.test(TZ)
            ? 'EUR'
            : 'USD';
  },
  rs = (n) =>
    new Intl.NumberFormat(curr() === 'INR' ? 'en-IN' : undefined, {
      style: 'currency',
      currency: curr(),
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(n);
