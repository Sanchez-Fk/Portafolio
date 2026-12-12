/**
 * grabar-demos.mjs — graba los demos cuadro a cuadro para el recorrido
 *
 * Igual que grabar-sitio.mjs: el reloj de la página lo controla Playwright,
 * así que las animaciones (y el 3D de Esmalte y Kihap) salen fluidas aunque
 * cada captura tarde más que 1/30 s.
 *
 * Los demos tienen que estar sirviéndose (vite preview de cada `dist/`):
 *   Esmalte 4501 · Kihap 4502 · Turno 4503 · Traste 4504 · Rescoldo 4505
 * Flowy y Mini Bloques se graban desde su dirección pública.
 *
 * Cada toma queda en tmp/recorrido/<toma>/00001.jpg…
 *
 *   node recorrido/grabar-demos.mjs [toma…]
 */

import { chromium } from 'playwright';
import { mkdir, rm } from 'node:fs/promises';

const FPS = 30;
const OUT = new URL('../tmp/recorrido/', import.meta.url).pathname;

const desk = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/* `scroll` = [desde, hasta] en px; `before(page)` corre antes del primer cuadro */
const shots = {
  esmalte: { url: 'http://localhost:4501/', device: desk, seconds: 5, wait: 5, scroll: [0, 2800] },
  kihap: { url: 'http://localhost:4502/', device: desk, seconds: 3, wait: 1.5, scroll: [0, 260] },
  'kihap-tel': { url: 'http://localhost:4502/', device: phone, seconds: 3, wait: 1.5, scroll: [0, 900] },
  turno: {
    url: 'http://localhost:4503/',
    device: desk,
    seconds: 3,
    wait: 2,
    // Entra con la cuenta demo de administrador y graba el panel
    before: (page) => page.getByRole('button', { name: /Administrador/ }).first().click(),
  },
  traste: { url: 'http://localhost:4504/', device: desk, seconds: 2.5, wait: 1.5, scroll: [0, 400] },
  rescoldo: { url: 'http://localhost:4505/', device: desk, seconds: 2.5, wait: 2, scroll: [0, 300] },
  minibloques: { url: 'https://mini-bloques.vercel.app/', device: desk, seconds: 2.5, wait: 2, scroll: [0, 300] },
  flowy: {
    url: 'https://flowy-panel.vercel.app/',
    device: desk,
    seconds: 2.5,
    wait: 2,
    scroll: [0, 200],
    // Su entrada es CSS (no la mueve el reloj de Playwright): tiempo real para que termine
    before: (page) => page.waitForTimeout(3000),
  },
};

const only = process.argv.slice(2);
const browser = await chromium.launch();

for (const [name, shot] of Object.entries(shots)) {
  if (only.length && !only.includes(name)) continue;
  const context = await browser.newContext({ ...shot.device, locale: 'es-CO', reducedMotion: 'no-preference' });
  const page = await context.newPage();
  await page.clock.install();
  await page.goto(shot.url, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  const tick = () => page.clock.runFor(1000 / FPS);
  // Deja que carguen modelos 3D y entren las animaciones de portada
  for (let i = 0; i < shot.wait * FPS; i++) await tick();
  if (shot.before) {
    await shot.before(page);
    for (let i = 0; i < 2 * FPS; i++) await tick();
  }

  const dir = `${OUT}${name}/`;
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  const frames = Math.round(shot.seconds * FPS);
  for (let i = 0; i < frames; i++) {
    if (shot.scroll) {
      const [from, to] = shot.scroll;
      await page.evaluate((v) => window.scrollTo(0, v), from + (to - from) * ease(i / (frames - 1)));
    }
    await tick();
    await page.screenshot({ path: `${dir}${String(i + 1).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90 });
  }
  console.log(`${name}: ${frames} cuadros`);
  await context.close();
}

await browser.close();
