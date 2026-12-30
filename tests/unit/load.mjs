// The app is one shared scope, not modules, so the parts under test are run together
// with a stand-in for the page and handed back by name.
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const dir = new URL('../../src/app/', import.meta.url);

export function load({ now = '2027-03-04T20:00:00', names }) {
  const element = () =>
    new Proxy(function () {}, {
      get: (t, k) =>
        k === Symbol.toPrimitive ? () => '' : k === 'value' ? '' : k in t ? t[k] : element(),
      set: () => true,
      apply: () => undefined,
    });
  const RealDate = Date;
  const at = new RealDate(now).getTime();
  class FixedDate extends RealDate {
    constructor(...a) {
      super(...(a.length ? a : [at]));
    }
    static now() {
      return at;
    }
  }
  const wanted = /^(00|01|02|03|04|05|06|07|08|13|14|19|20|21)-/;
  const source = readdirSync(dir)
    .filter((f) => wanted.test(f))
    .sort()
    .map((f) => readFileSync(new URL(f, dir), 'utf8'))
    .join('\n');
  const context = {
    Date: FixedDate,
    Intl,
    structuredClone,
    console,
    setTimeout: () => 0,
    clearTimeout() {},
    requestAnimationFrame: () => 0,
    addEventListener() {},
    matchMedia: () => ({ matches: true }),
    localStorage: { getItem: () => null, setItem() {} },
    location: { hash: '' },
    history: {},
    document: { getElementById: element, addEventListener() {}, querySelectorAll: () => [] },
    WXS: ['clear', 'mist', 'rain', 'snow'],
    STK: { lake: {} },
    ST: {},
  };
  context.window = context;
  vm.createContext(context);
  return vm.runInContext(
    `${source}\n;local = true; got.add(...NAMES); NAMES.forEach((n) => got.add(n));\n({ S, ${names.join(', ')} })`,
    context,
  );
}
