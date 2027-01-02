// Checks the built site: links, meta tags, structured data, sitemap and file sizes.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { globSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const read = (f) => readFileSync(dist + f, 'utf8');
const problems = [];
const check = (ok, message) => ok || problems.push(message);

const site = read('sitemap.xml').match(/<loc>(.*?)<\/loc>/)[1];
const base = new URL(site).pathname;
const pages = [
  'index.html',
  'about/index.html',
  'how/index.html',
  'privacy/index.html',
  'terms/index.html',
  '404.html',
];

for (const p of pages) {
  const html = read(p);
  const one = (re, name) =>
    check((html.match(re) || []).length === 1, `${p}: expected one ${name}`);
  one(/<title>/g, 'title');
  one(/<meta name="description"/g, 'description');
  one(/<link rel="canonical"/g, 'canonical link');
  one(/<meta property="og:image" /g, 'share image');
  one(/<html lang="en">/g, 'language');
  check(!/\{\{|<!-- (head|styles|scripts|links) -->/.test(html), `${p}: a placeholder was left in`);
  const title = html.match(/<title>(.*?)<\/title>/)[1];
  const description = html.match(/<meta name="description" content="(.*?)"/)[1];
  check(title.length <= 65, `${p}: title is ${title.length} characters`);
  check(
    p === '404.html' || (description.length >= 25 && description.length <= 165),
    `${p}: description is ${description.length} characters`,
  );
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    const data = JSON.parse(json);
    check(data['@context'] && data['@type'], `${p}: structured data is missing its type`);
  }
  for (const [, link] of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
    if (/^(https?:|data:)/.test(link) && !link.startsWith(site)) continue;
    const path = new URL(link, new URL(p === 'index.html' ? '' : p, site)).pathname.slice(
      base.length,
    );
    const file = dist + (path.endsWith('/') || !path ? `${path}index.html` : path);
    check(existsSync(file), `${p}: broken link to ${link}`);
  }
}
for (const [, loc] of read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g))
  check(existsSync(`${dist}${loc.slice(site.length)}index.html`), `sitemap: ${loc} does not exist`);
check(
  read('robots.txt').includes(`${site}sitemap.xml`),
  'robots.txt does not point at the sitemap',
);
check(!read('robots.txt').includes('Disallow: /'), 'robots.txt blocks the site');

// Size limits in KB, so the site stays quick on a slow phone.
const kb = (pattern) =>
  globSync(pattern, { cwd: dist }).reduce((a, f) => a + statSync(dist + f).size / 1024, 0);
for (const [pattern, limit] of [
  ['assets/app.*.js', 210],
  ['assets/*.css', 62],
  ['assets/village.*.js', 660],
  ['assets/fonts/*.woff2', 160],
  ['og.jpg', 150],
  ['*.png', 80],
])
  check(
    kb(pattern) > 0 && kb(pattern) <= limit,
    `${pattern} is ${kb(pattern).toFixed(0)} KB, the limit is ${limit} KB`,
  );

if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join('\n'));
  process.exit(1);
}
console.log(
  `Checked ${pages.length} pages: links, tags, structured data, sitemap and sizes are fine.`,
);
