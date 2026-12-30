// Keeps a copy of the page so it opens offline and on bad connections.
const VERSION = '{{version}}';
const CACHE = `lantern-lake-${VERSION}`;
const FILES = '{{precache}}';

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((all) =>
        Promise.all(
          all
            .filter((k) => k.startsWith('lantern-lake-') && k !== CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') e.respondWith(page(e.request));
  else if (url.pathname.includes('/assets/'))
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
});

// Pages come from the network, so a new version (or a rollback) shows up on the next visit.
// After three seconds of waiting, the saved copy is used instead.
async function page(request) {
  const saved = async () => (isHome(request) ? caches.match('./') : undefined);
  const fresh = fetch(request);
  fresh.catch(() => {});
  try {
    const slow = new Promise((resolve) => setTimeout(resolve, 3000));
    return (await Promise.race([fresh, slow])) || (await saved()) || (await fresh);
  } catch {
    return (await saved()) || Response.error();
  }
}

const isHome = (request) =>
  new URL(request.url).pathname === new URL('./', self.registration.scope).pathname;
