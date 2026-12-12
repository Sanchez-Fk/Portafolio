/**
 * site.js — datos que no se traducen
 *
 * Para añadir un proyecto: agrega un objeto a `projects` y sus claves
 * `work.<id>.type` y `work.<id>.desc` en es.json y en.json. A partir del
 * tercero, Projects.jsx activa solo el carrusel horizontal en escritorio.
 *
 * `url` es opcional: sin ella el título no es un enlace. Nunca pongas un
 * marcador provisional: en producción sería un enlace roto.
 *
 * `cover` también: sin captura, la tarjeta muestra una portada provisional
 * marcada como tal. Las capturas van a 1200 px de ancho en webp.
 *
 * `featured` lo lleva a las tarjetas grandes; el resto va a "Más trabajos".
 * `badge` marca lo que no es un proyecto para un cliente real: 'demo' para
 * los negocios ficticios y 'app' para Palabra Diaria. Su texto está en
 * `work.badge.<badge>`.
 */

import nodeLogo from '../assets/stack/nodedotjs.svg';
import pythonLogo from '../assets/stack/python.svg';
import reactLogo from '../assets/stack/react.svg';
import jsLogo from '../assets/stack/javascript.svg';
import electronLogo from '../assets/stack/electron.svg';
import capacitorLogo from '../assets/stack/capacitor.svg';
import gsapLogo from '../assets/stack/greensock.svg';
import htmlLogo from '../assets/stack/html5.svg';
import cssLogo from '../assets/stack/css.svg';
import gitLogo from '../assets/stack/git.svg';
import flowyCover from '../assets/projects/flowy.webp';
import miniBloquesCover from '../assets/projects/mini-bloques.webp';
import esmalteCover from '../assets/projects/esmalte.webp';
import trasteCover from '../assets/projects/traste.webp';
import rescoldoCover from '../assets/projects/rescoldo.webp';
import kihapCover from '../assets/projects/kihap.webp';
import turnoCover from '../assets/projects/turno.webp';
import palabraDiariaCover from '../assets/projects/palabra-diaria.webp';

export const contact = {
  email: 'josemanuel.sanchez.06@gmail.com',
  phone: '+57 314 480 6854',
  phoneHref: 'tel:+573144806854',
  whatsapp: 'https://wa.me/573144806854',
  github: 'https://github.com/Sanchez-Fk',
  linkedin: 'https://www.linkedin.com/in/jos%C3%A9-manuel-sanchez-2195b0366/',
  instagram: 'https://www.instagram.com/sanchez_bk_/',
  cv: '/cv/CV-Jose-Manuel-Sanchez-Marin.pdf',
};

/* Los ids son las anclas reales de la página. */
export const sections = [
  { id: 'hero', label: 'nav.hero' },
  { id: 'sobre-mi', label: 'nav.about' },
  { id: 'proyectos', label: 'nav.work' },
  { id: 'habilidades', label: 'nav.skills' },
  { id: 'contacto', label: 'nav.contact' },
];

export const projects = [
  {
    id: 'flowy',
    title: 'Flowy',
    url: 'https://flowy-panel.vercel.app/',
    cover: flowyCover,
    featured: true,
    stack: ['Next.js', 'Fastify', 'PostgreSQL', 'Redis'],
  },
  {
    id: 'esmalte',
    title: 'Esmalte',
    url: 'https://esmalte-demo.vercel.app/',
    cover: esmalteCover,
    badge: 'demo',
    featured: true,
    stack: ['React', 'Three.js', 'GSAP', 'Motion'],
  },
  {
    id: 'traste',
    title: 'Traste',
    url: 'https://traste-demo.vercel.app/',
    cover: trasteCover,
    badge: 'demo',
    stack: ['React', 'React Router', 'SSR'],
  },
  {
    id: 'rescoldo',
    title: 'Rescoldo',
    url: 'https://rescoldo-demo-jms.vercel.app/',
    cover: rescoldoCover,
    badge: 'demo',
    stack: ['React', 'GSAP', 'Motion'],
  },
  {
    id: 'kihap',
    title: 'Kihap',
    url: 'https://kihap-demo.vercel.app/',
    cover: kihapCover,
    badge: 'demo',
    stack: ['React', 'Three.js', 'GSAP'],
  },
  {
    id: 'turno',
    title: 'Turno',
    url: 'https://turno-demo-jms.vercel.app/',
    cover: turnoCover,
    badge: 'demo',
    stack: ['React', 'Motion', 'SVG'],
  },
  {
    id: 'miniBloques',
    title: 'Mini Bloques',
    url: 'https://mini-bloques.vercel.app/',
    cover: miniBloquesCover,
    stack: ['JavaScript', 'Three.js', 'CSS', 'Python'],
  },
  {
    id: 'palabraDiaria',
    title: 'Palabra Diaria',
    cover: palabraDiariaCover,
    badge: 'app',
    stack: ['Kotlin', 'Jetpack Compose', 'Room'],
  },
  {
    id: 'spartan',
    title: 'Spartan',
    stack: ['React', 'Node.js', 'WebSockets', 'Electron', 'Capacitor', 'React Native'],
  },
];

/* `key` = nombre de marca, igual en todos los idiomas.
   `t` = clave de traducción, para lo que sí cambia. */
export const skillGroups = [
  {
    title: 'skills.frontend',
    items: [
      { key: 'React', logo: reactLogo },
      { key: 'JavaScript (ES6+)', logo: jsLogo },
      { key: 'HTML5', logo: htmlLogo },
      { key: 'CSS3', logo: cssLogo },
      { key: 'Next.js' },
      { key: 'React Native' },
      { key: 'GSAP / ScrollTrigger', logo: gsapLogo },
      { t: 'skills.responsive' },
      { t: 'skills.a11y' },
    ],
  },
  {
    title: 'skills.backend',
    items: [
      { key: 'Node.js', logo: nodeLogo },
      { key: 'APIs REST' },
      { key: 'WebSockets' },
      { key: 'Supabase' },
      { key: 'SQLite' },
      { key: 'Python', logo: pythonLogo },
    ],
  },
  {
    title: 'skills.tools',
    items: [
      { key: 'Git / GitHub', logo: gitLogo },
      { key: 'Vite' },
      { key: 'Vitest' },
      { key: 'Electron', logo: electronLogo },
      { key: 'Capacitor', logo: capacitorLogo },
      { key: 'Figma' },
      { key: 'Spec-Driven Development' },
    ],
  },
  {
    title: 'skills.basics',
    quiet: true,
    items: [{ key: 'Angular' }, { key: 'PHP' }, { t: 'skills.ai' }],
  },
  {
    title: 'skills.learning',
    quiet: true,
    items: [{ key: 'TypeScript' }, { t: 'skills.testing' }],
  },
];
