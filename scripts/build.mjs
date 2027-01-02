// Builds the site into dist/. With --artifact it writes one self-contained dist-artifact/index.html instead.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildSync, transformSync } from 'esbuild';

const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 10);
const artifact = process.argv.includes('--artifact');
const out = artifact ? 'dist-artifact/' : 'dist/';
const config = JSON.parse(read('site.config.json'));
const url = (process.env.SITE_URL || config.url).replace(/\/*$/, '/');

rmSync(new URL(out, root), { recursive: true, force: true });
mkdirSync(new URL(out, root), { recursive: true });
const write = (f, s) => {
  const to = new URL(out + f, root);
  mkdirSync(new URL('.', to), { recursive: true });
  writeFileSync(to, s);
};

// The files in src/app share one scope, so they are joined in number order rather than imported.
const source = readdirSync(new URL('src/app/', root))
  .filter((f) => f.endsWith('.js'))
  .sort()
  .map((f) => read(`src/app/${f}`))
  .join('\n');
const js = transformSync(`{\n${source}\n}`, { minify: true, target: 'es2022' }).code;
const shell = read('src/index.html');
// The village is a real module that uses three.js, so it is bundled rather than joined.
const village = buildSync({
  entryPoints: [fileURLToPath(new URL('src/village/village.js', root))],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  target: 'es2022',
  legalComments: 'none',
}).outputFiles[0].text;
// Dawdle travels as one script: its page and styles as a string, then its code.
const small = (s, loader) => transformSync(s, { loader, minify: true, target: 'es2022' }).code;
const dawdle = `window.DAWDLE=${JSON.stringify({ page: `<style>${small(read('src/dawdle/dawdle.css'), 'css')}</style>${read('src/dawdle/dawdle.html')}` })};${small(read('src/dawdle/dawdle.js'), 'js')}`;

if (artifact) {
  const css = transformSync(read('src/styles.css'), { loader: 'css', minify: true }).code;
  write(
    'index.html',
    shell
      .replace('<title>Lake It Easy</title>', '<title>Lake It Easy</title>')
      .replace('<!-- head -->\n', () => read('src/artifact-head.html'))
      .replace('<!-- styles -->\n', () => `<style>${css}</style>\n`)
      .replace(/<noscript>.*?<\/noscript>\n|<!-- links -->/gs, '')
      .replace('<!-- scripts -->\n', () =>
        [village, dawdle, js]
          .map((x) => `<script>${x.replace(/<\/script/g, '<\\/script')}</script>\n`)
          .join(''),
      ),
  );
} else {
  site();
}

function site() {
  const css = transformSync(read('src/fonts.css') + read('src/styles.css'), {
    loader: 'css',
    minify: true,
  }).code;
  const files = {
    js: `assets/app.${hash(js)}.js`,
    dawdle: `assets/dawdle.${hash(dawdle)}.js`,
    village: `assets/village.${hash(village)}.js`,
    css: `assets/app.${hash(css)}.css`,
  };
  let commit = process.env.GITHUB_SHA || '';
  if (!commit)
    try {
      commit = execSync('git rev-parse HEAD', { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] })
        .toString()
        .trim();
    } catch {
      commit = 'local';
    }

  write(files.js, js);
  write(files.dawdle, dawdle);
  write(files.village, village);
  write(files.css, css);
  write('bundle.lint.js', source); // linted, never deployed
  cpSync(new URL('public/', root), new URL(out, root), { recursive: true });
  for (const [pkg, name, kind = ''] of [
    ['gowun-batang', 'gowun-batang-latin-400-normal'],
    ['gowun-dodum', 'gowun-dodum-latin-400-normal'],
    ['caprasimo', 'caprasimo-latin-400-normal'],
    ['gaegu', 'gaegu-latin-700-normal'],
    ['limelight', 'limelight-latin-400-normal'],
    ['gabarito', 'gabarito-latin-wght-normal', '-variable'],
  ]) {
    cpSync(
      new URL(`node_modules/@fontsource${kind}/${pkg}/files/${name}.woff2`, root),
      new URL(`${out}assets/fonts/${name}.woff2`, root),
    );
    cpSync(
      new URL(`node_modules/@fontsource${kind}/${pkg}/LICENSE`, root),
      new URL(`${out}assets/fonts/${pkg}-LICENSE.txt`, root),
    );
  }

  const count = config.goatcounter;
  const policy = [
    "default-src 'none'",
    `script-src 'self'${count ? ' https://gc.zgo.at' : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${count ? ` https://${count}.goatcounter.com` : ''}`,
    "media-src 'self'",
    "manifest-src 'self'",
    "worker-src 'self'",
    "form-action 'none'",
    "base-uri 'none'",
  ].join('; ');

  const faq = JSON.parse(read('src/faq.json'));
  const title = 'Lake It Easy: a calm habit tracker and evening journal';
  const about =
    'Tap what you did, watch the lanterns go up, and see your year take shape. A free habit tracker, planner and journal with no account.';
  const ld = (o) =>
    `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>\n`;
  const app = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Lake It Easy',
    url,
    description: about,
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    image: `${url}og.jpg`,
    author: { '@type': 'Person', name: config.author },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };
  const questions = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
  const head = (path, t, d, up) => `<meta http-equiv="Content-Security-Policy" content="${policy}">
<meta name="description" content="${d}">
<link rel="canonical" href="${url}${path}">
<meta name="theme-color" content="#12333c">
<meta name="referrer" content="no-referrer">
<link rel="icon" href="${up}icon.svg" type="image/svg+xml">
<link rel="icon" href="${up}favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="${up}apple-touch-icon.png">
<link rel="manifest" href="${up}manifest.webmanifest">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Lake It Easy">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${url}${path}">
<meta property="og:image" content="${url}og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A small lit village on a lake at night, under a half moon and pearl-coloured clouds">
<meta name="twitter:card" content="summary_large_image">
`;
  const counter = (up) =>
    (count
      ? `<script data-goatcounter="https://${count}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>\n`
      : '') + `<script src="${up}offline.js" defer></script>\n`;

  write(
    'index.html',
    shell
      .replace('<title>Lake It Easy</title>', `<title>${title}</title>`)
      .replace(
        '<!-- head -->\n',
        () =>
          head('', title, about, '') +
          `<meta name="dawdle" content="${files.dawdle}">\n<meta name="village" content="${files.village}">\n` +
          ld(app),
      )
      .replace(
        '<!-- styles -->\n',
        `<link rel="preload" href="assets/fonts/gowun-batang-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="${files.css}">\n`,
      )
      .replace(
        '<!-- links -->',
        '<p class="hand2 small-links"><a href="about/">About</a> <a href="how/">How it works</a> <a href="privacy/">Privacy</a> <a href="terms/">Terms</a></p>',
      )
      .replace('<!-- scripts -->\n', () => `<script src="${files.js}"></script>\n${counter('')}`),
  );

  const layout = read('src/pages/layout.html');
  const fill = (s) =>
    s
      .replaceAll('{{repo}}', config.repo)
      .replaceAll('{{author}}', config.author)
      .replace(
        '{{analytics}}',
        count ? read('src/pages/analytics-on.html') : read('src/pages/analytics-off.html'),
      )
      .replace('{{faq}}', () => faq.map(([q, a]) => `<h2>${q}</h2>\n<p>${a}</p>`).join('\n'));
  const page = (name, t, d, extra = '') => {
    const lost = name === '404';
    // 404 pages are served from any depth, so they need absolute paths.
    const up = lost ? new URL(url).pathname : '../';
    write(
      lost ? '404.html' : `${name}/index.html`,
      layout
        .replace('{{title}}', `${t} · Lake It Easy`)
        .replace(
          '{{head}}',
          () =>
            head(lost ? '' : `${name}/`, `${t} · Lake It Easy`, d, up) +
            (lost ? '<meta name="robots" content="noindex">\n' : '') +
            `<link rel="stylesheet" href="${up}${files.css}">\n` +
            extra,
        )
        .replace('{{body}}', () => fill(read(`src/pages/${name}.html`)))
        .replaceAll('{{up}}', up)
        .replace('{{scripts}}', counter(up)),
    );
  };
  page(
    'about',
    'About',
    'What Lake It Easy is, how it works, and answers to common questions about this free, private habit tracker and journal.',
    ld(questions),
  );
  page(
    'how',
    'How it works',
    'A short film about how Lake It Easy is made: saving, the 3D village, the planner, and working offline.',
  );
  page(
    'privacy',
    'Privacy',
    'Your days stay in your own browser. What Lake It Easy stores, what it never sees, and how to erase it.',
  );
  page('terms', 'Terms', 'The terms for using Lake It Easy.');
  page('404', 'Page not found', 'This page does not exist.');

  const pages = ['', 'about/', 'how/', 'privacy/', 'terms/'];
  write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${url}${p}</loc></url>`).join('\n')}\n</urlset>\n`,
  );
  write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${url}sitemap.xml\n`);
  write(
    'llms.txt',
    `# Lake It Easy\n\n> ${about}\n\n${faq.map(([q, a]) => `## ${q}\n\n${a}\n`).join('\n')}\n- [Open the app](${url})\n- [Source](${config.repo})\n`,
  );
  write('version.json', JSON.stringify({ commit, app: hash(js + css) }) + '\n');

  const precache = [
    './',
    files.js,
    files.dawdle,
    files.village,
    files.css,
    'icon.svg',
    'manifest.webmanifest',
    ...readdirSync(new URL(`${out}assets/fonts/`, root))
      .filter((f) => f.endsWith('.woff2'))
      .map((f) => `assets/fonts/${f}`),
  ];
  write(
    'sw.js',
    read('src/sw.js')
      .replace("'{{version}}'", `'${hash(js + dawdle + village + css + shell)}'`)
      .replace("'{{precache}}'", JSON.stringify(precache)),
  );

  console.log(
    `dist/ ready: script ${(js.length / 1024).toFixed(0)} KB, styles ${(css.length / 1024).toFixed(0)} KB, for ${url}`,
  );
}
