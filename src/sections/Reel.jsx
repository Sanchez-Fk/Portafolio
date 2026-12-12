/**
 * Reel — recorrido por los proyectos que avanza con el scroll
 *
 * No es un <video>: son 150 cuadros webp (public/recorrido/, ~4 MB) que se
 * dibujan en un canvas según cuánto se ha bajado. Así va igual de fluido
 * hacia atrás y hacia adelante, también en iPhone. Los cuadros salen de
 * video/recorrido/ (ver su README).
 *
 * - Los cuadros se piden solo cuando la sección se acerca: no pesan en la
 *   carga inicial. Primero el primero, luego el resto en orden.
 * - Los rótulos son texto del sitio (traducible y legible por lectores de
 *   pantalla); el video no lleva texto.
 * - Con movimiento reducido no hay pin ni scrub: se ve un cuadro fijo con el
 *   rótulo final. En el servidor también, así el HTML nunca nace vacío.
 */

import { useEffect, useRef } from 'react';
import { projects } from '../data/site.js';
import { useI18n } from '../hooks/useI18n.jsx';
import { useMotion } from '../hooks/useMotion.js';
import { ScrollTrigger } from '../lib/gsap.js';

const FRAMES = 150;
const STILL = 118;                       // cuadro del abanico, para la versión fija
const src = (i) => `/recorrido/${String(i + 1).padStart(3, '0')}.webp`;

/* Tramo de avance en que se ve cada rótulo: [entra, sale] */
const CAPTIONS = [
  { key: 'reel.c1', range: [0, 0.265] },
  { key: 'reel.c2', range: [0.32, 0.56] },
  { key: 'reel.c3', range: [0.62, 0.83] },
  { key: 'reel.c4', range: [0.88, 1.01], final: true },
];
/* Cada rótulo termina de irse antes de que entre el siguiente: entre tramos
   hay al menos 2 × FADE, así nunca se ven dos textos encimados */
const FADE = 0.025;
const VIDEO_BAND = 0.74;                 // alto de pantalla que ocupa el video
const PORTRAIT_ZOOM = 1.15;

function captionOpacity(p, [a, b]) {
  if (p < a - FADE || p > b + FADE) return 0;
  if (p < a) return (p - (a - FADE)) / FADE;
  if (p > b) return 1 - (p - b) / FADE;
  return 1;
}

export function Reel() {
  const { t } = useI18n();
  const motion = useMotion();
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const captionRefs = useRef([]);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!motion || !section || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    const images = new Array(FRAMES);
    let current = 0;
    let started = false;
    let raf = 0;

    /* Cuadro cargado más cercano al pedido, para no dibujar huecos */
    const nearest = (i) => {
      for (let d = 0; d < FRAMES; d++) {
        const a = images[i - d];
        if (a?.complete && a.naturalWidth) return a;
        const b = images[i + d];
        if (b?.complete && b.naturalWidth) return b;
      }
      return null;
    };

    const draw = () => {
      raf = 0;
      const img = nearest(current);
      if (!img) return;
      const { width: cw, height: ch } = canvas;
      // Apaisado: cabe entera en el 74 % de arriba y abajo queda una franja
      // libre para los rótulos. Vertical: un 15 % más ancha que la pantalla
      // (lo importante va al centro) y un poco por encima de la mitad.
      // El fondo del video es el del sitio, así que no se nota el borde
      const portrait = cw < ch;
      const box = ch * VIDEO_BAND;
      const scale = portrait
        ? (cw * PORTRAIT_ZOOM) / img.naturalWidth
        : Math.min(cw / img.naturalWidth, box / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      const y = portrait ? ch * 0.4 - h / 2 : ch * 0.06 + (box - h) / 2;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, (cw - w) / 2, y, w, h);
    };

    const requestDraw = () => { if (!raf) raf = requestAnimationFrame(draw); };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      requestDraw();
    };

    const load = (i) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => { if (Math.abs(i - current) < 3) requestDraw(); };
      img.src = src(i);
      images[i] = img;
      return img;
    };

    /* Primero el primero; luego el resto, de a pocos para no ahogar la red */
    const preload = () => {
      if (started) return;
      started = true;
      load(0).onload = () => { requestDraw(); queue(1); };
    };
    const queue = (from) => {
      const batch = Math.min(FRAMES, from + 6);
      let left = batch - from;
      const done = () => { if (--left === 0 && batch < FRAMES) queue(batch); };
      for (let i = from; i < batch; i++) {
        const img = load(i);
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      }
    };

    const near = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { preload(); near.disconnect(); }
    // Que asome de verdad: el hero mide una pantalla y deja la sección pegada al borde
    }, { rootMargin: '0px 0px -10% 0px' });
    near.observe(section);

    const setProgress = (p) => {
      current = Math.min(FRAMES - 1, Math.round(p * (FRAMES - 1)));
      CAPTIONS.forEach((c, i) => {
        const el = captionRefs.current[i];
        if (!el) return;
        const o = captionOpacity(p, c.range);
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translateY(${((1 - o) * 12).toFixed(1)}px)`;
        el.style.visibility = o > 0 ? 'visible' : 'hidden';
      });
      requestDraw();
    };

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => setProgress(self.progress),
      onRefresh: (self) => setProgress(self.progress),
    });

    resize();
    window.addEventListener('resize', resize);
    setProgress(0);

    return () => {
      trigger.kill();
      near.disconnect();
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
      captionRefs.current.forEach((el) => el && el.removeAttribute('style'));
    };
  }, [motion]);

  // El alto de la sección depende del modo: hay que recalcular los demás triggers
  useEffect(() => { ScrollTrigger.refresh(); }, [motion]);

  return (
    <section
      ref={sectionRef}
      className={motion ? 'reel reel--scrub' : 'reel'}
      aria-label={t('reel.label')}
    >
      <div className="reel__stage">
        {motion
          ? <canvas ref={canvasRef} className="reel__canvas" aria-hidden="true" />
          : <img className="reel__still" src={src(STILL)} alt="" width="1600" height="900" loading="lazy" decoding="async" />}

        <div className="reel__captions">
          {CAPTIONS.map((c, i) => (
            // Sin movimiento solo queda el rótulo final
            (motion || c.final) && (
              <p
                key={c.key}
                ref={(el) => { captionRefs.current[i] = el; }}
                className={c.final ? 'reel__caption reel__caption--final' : 'reel__caption'}
              >
                <span className="reel__eyebrow">{t(`${c.key}.eyebrow`).replace('{n}', projects.length)}</span>
                <span className="reel__text">{t(`${c.key}.text`)}</span>
                {c.final && <a className="reel__cta" href="#proyectos">{t('reel.cta')}</a>}
              </p>
            )
          ))}
        </div>
      </div>
    </section>
  );
}
