// Serves dist/ at http://localhost:4173, the way GitHub Pages does.
import { createServer } from 'node:http';
import { gzipSync } from 'node:zlib';
import { readFile } from 'node:fs/promises';
import { extname, normalize, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};
const port = Number(process.env.PORT) || 4173;

createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (path.endsWith('/')) path += 'index.html';
  try {
    const body = await readFile(join(dist, path));
    const type = types[extname(path)] || 'application/octet-stream';
    const zip = /text|json|xml|svg/.test(type) && /gzip/.test(req.headers['accept-encoding']);
    res
      .writeHead(200, { 'content-type': type, ...(zip && { 'content-encoding': 'gzip' }) })
      .end(zip ? gzipSync(body) : body);
  } catch {
    res
      .writeHead(404, { 'content-type': types['.html'] })
      .end(await readFile(join(dist, '404.html')).catch(() => 'Not found'));
  }
}).listen(port, () => console.log(`http://localhost:${port}`));
