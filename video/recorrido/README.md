# Recorrido por los proyectos

Los 150 cuadros de `public/recorrido/` que `src/sections/Reel.jsx` dibuja en un
canvas según el scroll, justo después del hero. Pesan unos 4 MB y solo se piden
cuando la sección asoma en pantalla.

Los textos no van dentro de los cuadros: los pone el sitio encima, traducidos
(`reel.*` en `src/i18n/`).

## Regenerarlo

1. Sirve cada demo compilado (`npm run build` en su carpeta y después
   `npx vite preview --port <puerto>`):

   | Demo | Carpeta | Puerto |
   |---|---|---|
   | Esmalte | `~/Proyectos/demos/clinica` | 4501 |
   | Kihap | `~/Proyectos/demos/academia` | 4502 |
   | Turno | `~/Proyectos/demos/panel` | 4503 |
   | Traste | `~/Proyectos/demos/traste` | 4504 |
   | Rescoldo | `~/Proyectos/demos/rescoldo` | 4505 |

   Flowy y Mini Bloques se graban desde su dirección pública.

2. Desde `video/`:

   ```bash
   node recorrido/grabar-demos.mjs        # graba las 8 tomas en tmp/recorrido/ (~5 min)
   node recorrido/componer.mjs 150 --hoja # cuadros en public/recorrido/ (~2 min)
   ```

   `grabar-demos.mjs esmalte kihap` regraba solo esas tomas. `--hoja` deja
   una hoja de contactos en `tmp/recorrido-hoja.jpg`, y siempre queda un MP4
   de revisión en `tmp/recorrido-revision.mp4`.

## Cambiar cosas

- **Qué se graba de cada demo** (URL, segundos, scroll): `shots` en
  `grabar-demos.mjs`.
- **Coreografía** (laptop, teléfono, abanico): `render(p)` en `escena.html`.
  Ábrela en el navegador después de grabar y prueba `render(0.4)` en la consola.
- **Cuántos cuadros**: el número que recibe `componer.mjs` y `FRAMES` en
  `Reel.jsx`. Tienen que coincidir.
- **Cuándo aparece cada rótulo**: `CAPTIONS` en `Reel.jsx`.
