// Rasterises every scene layer defined in scenes.mjs to assets/art/<scene>-<layer>.webp
// Usage: node tools/art/render.mjs [sceneName ...]
// Requires Playwright (Chromium) and Python 3 with Pillow for the WebP conversion.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { SCENES } from './scenes.mjs';
import { W, H, defs } from './lib.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const out = path.join(root, 'assets/art');
const tmp = path.join(root, 'tools/art/.tmp');
fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(tmp, { recursive: true });

const font = (w, s) => `@font-face{font-family:'EB Garamond';font-style:${s};font-weight:${w};src:url('file://${root}/assets/fonts/eb-garamond-latin-${w}-${s}.woff2') format('woff2')}`;
const css = [font(400, 'normal'), font(400, 'italic'), font(600, 'italic'), font(500, 'normal')].join('');

const only = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const jobs = [];
for (const [name, scene] of Object.entries(SCENES)) {
  if (only.length && !only.includes(name)) continue;
  const w = scene.w || W, h = scene.h || H;
  await page.setViewportSize({ width: w, height: h });
  for (const [layer, fn] of Object.entries(scene.layers)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs(scene.seed || 3)}${fn()}</svg>`;
    await page.setContent(`<!doctype html><html><head><style>${css}html,body{margin:0;background:transparent}</style></head><body>${svg}</body></html>`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const png = path.join(tmp, `${name}-${layer}.png`);
    await page.screenshot({ path: png, omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
    const q = (scene.quality && scene.quality[layer]) || 80;
    jobs.push([png, path.join(out, `${name}-${layer}.webp`), String(q)]);
    console.log('rendered', name, layer);
  }
}
await browser.close();
fs.writeFileSync(path.join(tmp, 'jobs.json'), JSON.stringify(jobs));
execFileSync('python3', ['-c', `
import json,sys
from PIL import Image
for src,dst,q in json.load(open(sys.argv[1])):
    im=Image.open(src).convert('RGBA')
    ex=im.getextrema()[3]
    if ex[0]==255: im=im.convert('RGB')
    im.save(dst,'WEBP',quality=int(q),method=6)
`, path.join(tmp, 'jobs.json')], { stdio: 'inherit' });
console.log('done', jobs.length, 'layers');
