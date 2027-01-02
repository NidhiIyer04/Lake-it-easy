// Draws the share picture and the icons from the real app. Run `npm run images` after changing the scene.
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const at = (f) => new URL(`../public/${f}`, import.meta.url);
const server = spawn('node', ['scripts/serve.mjs'], { env: { ...process.env, PORT: 4199 } });
await new Promise((r) => server.stdout.once('data', r));

const browser = await chromium.launch({
  channel: process.env.PW_CHANNEL,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({
  viewport: { width: 1200, height: 900 },
  timezoneId: 'Asia/Kolkata',
  reducedMotion: 'reduce',
});
await page.clock.install({ time: '2026-12-30T23:50:00+05:30' });
await page.goto('http://localhost:4199/');
await page.fill('#hn', '');
for (const id of ['care', 'make', 'quiet', 'people']) await page.click(`#hh-${id}`);
await page.click('#bg_');
for (const id of ['study', 'read', 'care', 'quiet', 'people']) await page.click(`#h-${id}`);
await page.addStyleTag({
  content: `body{padding:0!important}#home{display:block!important;height:auto!important}#log{display:none!important}#stage{height:630px!important;min-height:0!important}#top{padding:0!important;top:40px!important;left:64px!important}#hi{font-size:76px!important}#place{font-size:27px!important}#when,#feel,#did,#bar,#chest,#dock,#toast{display:none!important}`,
});
await page.clock.runFor(4200);
await page.evaluate(() => {
  document.getElementById('hi').textContent = 'Lake It Easy';
  document.getElementById('place').textContent = 'A quiet place to end the day';
});
const shot = await page.screenshot({ clip: { x: 0, y: 0, width: 1200, height: 630 } });
await browser.close();
server.kill();

await sharp(shot)
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(fileURLToPath(at('og.jpg')));
const icon = readFileSync(at('icon.svg'));
const png = (size) =>
  sharp(icon).resize(size).png({ compressionLevel: 9, palette: true }).toBuffer();
for (const [name, size] of [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['apple-touch-icon.png', 180],
])
  writeFileSync(at(name), await png(size));

// An .ico file is a small header in front of a PNG.
const small = await png(32);
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header.writeUInt8(32, 6);
header.writeUInt8(32, 7);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(small.length, 14);
header.writeUInt32LE(22, 18);
writeFileSync(at('favicon.ico'), Buffer.concat([header, small]));
