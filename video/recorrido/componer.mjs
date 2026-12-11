/**
 * componer.mjs — fotografía escena.html cuadro a cuadro
 *
 * El sitio no reproduce un MP4: dibuja en un canvas el cuadro que toca según
 * el scroll. Una secuencia de imágenes se mueve igual de fluida hacia atrás y
 * hacia adelante en todos los navegadores, también en iPhone, donde mover un
 * <video> con el scroll da tirones.
 *
 * Salida: public/recorrido/001.webp… (y un MP4 de revisión en tmp/).
 *
 *   node recorrido/componer.mjs [cuadros] [--hoja]
 */

import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdir, readdir, rm } from 'node:fs/promises';

const FRAMES = Number(process.argv.find((a) => /^\d+$/.test(a)) || 150);
const ROOT = new URL('..', import.meta.url).pathname;
const PNG = `${ROOT}tmp/recorrido-png/`;
const OUT = new URL('../../public/recorrido/', import.meta.url).pathname;
const QUALITY = 74;

const clips = {};
for (const name of await readdir(`${ROOT}tmp/recorrido`)) {
  clips[name] = (await readdir(`${ROOT}tmp/recorrido/${name}`)).length;
}

await rm(PNG, { recursive: true, force: true });
await mkdir(PNG, { recursive: true });
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
await page.addInitScript((c) => { window.CLIPS = c; }, clips);
await page.goto(`file://${ROOT}recorrido/escena.html`);

for (let i = 0; i < FRAMES; i++) {
  await page.evaluate((p) => window.render(p), i / (FRAMES - 1));
  const name = String(i + 1).padStart(3, '0');
  await page.screenshot({ path: `${PNG}${name}.png` });
  execFileSync('magick', [`${PNG}${name}.png`, '-quality', String(QUALITY), `${OUT}${name}.webp`]);
}
await browser.close();

// MP4 de revisión, para mirarlo de corrido sin abrir el sitio
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', `${PNG}%03d.png`,
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', `${ROOT}tmp/recorrido-revision.mp4`]);

if (process.argv.includes('--hoja')) {
  const picks = [0, 0.15, 0.3, 0.42, 0.55, 0.68, 0.8, 1].map((t) => `${PNG}${String(Math.round(t * (FRAMES - 1)) + 1).padStart(3, '0')}.png`);
  execFileSync('magick', ['montage', ...picks, '-tile', '4x2', '-geometry', '640x360+6+6', '-background', '#10111B', `${ROOT}tmp/recorrido-hoja.jpg`]);
}

console.log(`${FRAMES} cuadros en public/recorrido/`);
