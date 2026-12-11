/**
 * Projects — destacados y "Más trabajos"
 *
 * Los proyectos con `featured` van en tarjetas grandes. Con tres destacados o
 * más, en escritorio con ratón, la sección se fija y el scroll vertical mueve
 * esas tarjetas a lo ancho. En táctil no: secuestrar ese scroll es mala idea,
 * aunque la pantalla mida más de 1024px.
 *
 * El resto va debajo en una cuadrícula de tarjetas compactas, sin carrusel.
 */

import { useEffect, useRef } from 'react';
import { Reveal, SplitHeading } from '../components/Reveal.jsx';
import { projects } from '../data/site.js';
import { useI18n } from '../hooks/useI18n.jsx';
import { useMotion } from '../hooks/useMotion.js';
import { gsap } from '../lib/gsap.js';

const CAROUSEL_FROM = 3;

const featured = projects.filter((p) => p.featured);
const more = projects.filter((p) => !p.featured);

function ProjectCard({ project, tag: Tag = 'li', compact = false }) {
  const { t } = useI18n();
  const { id, title, url, stack, cover, badge } = project;
  const TitleTag = compact ? 'h4' : 'h3';

  return (
    <Tag className={compact ? 'project project--compact' : 'project'}>
      <div className="project__cover" aria-hidden="true">
        {cover ? (
          <img src={cover} alt="" width="1200" height="750" loading="lazy" decoding="async" />
        ) : (
          <>
            <span className="project__cover-title">{title}</span>
            <span className="project__cover-note">{t('work.previewNote')}</span>
          </>
        )}
      </div>
      {/* Fuera de la portada, que es decorativa: el lector de pantalla sí debe oírla */}
      {badge && <span className="project__badge">{t(`work.badge.${badge}`)}</span>}

      <p className="project__type">{t(`work.${id}.type`)}</p>
      <TitleTag className="project__title">
        {url ? (
          <a href={url} target="_blank" rel="noopener" aria-label={`${title}, ${t('a11y.newTab')}`}>{title}</a>
        ) : title}
      </TitleTag>
      <p className="project__desc">{t(`work.${id}.desc`)}</p>

      {stack.length > 0 && (
        <ul className="project__stack" aria-label={t('a11y.techList')}>
          {stack.map((tech) => <li key={tech}>{tech}</li>)}
        </ul>
      )}
    </Tag>
  );
}

export function Projects() {
  const { t } = useI18n();
  const motion = useMotion();
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const useCarousel = featured.length >= CAROUSEL_FROM;

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!useCarousel || !motion || !section || !viewport || !track) return undefined;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px) and (hover: hover) and (pointer: fine)', () => {
      section.classList.add('is-horizontal');

      const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          // 1px de scroll = 1px lateral
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      return () => section.classList.remove('is-horizontal');
    });

    return () => mm.revert();
  }, [motion, useCarousel]);

  return (
    <>
      <section ref={sectionRef} id="proyectos" className="work" aria-labelledby="work-title">
        <SplitHeading id="work-title" className="section__title">{t('work.title')}</SplitHeading>

        <div ref={viewportRef} className="work__viewport">
          <ol ref={trackRef} className="work__list">
            {featured.map((project) => (
              useCarousel
                ? <ProjectCard key={project.id} project={project} />
                : (
                  <Reveal as="li" key={project.id} className="work__item">
                    <ProjectCard project={project} tag="article" />
                  </Reveal>
                )
            ))}
          </ol>
        </div>
      </section>

      {/* Sección aparte: si el carrusel fija la de arriba, esta no entra en el pin */}
      {more.length > 0 && (
        <section className="work-more" aria-labelledby="work-more-title">
          <div className="work-more__head">
            <h3 id="work-more-title" className="work-more__title">{t('work.more')}</h3>
            <span className="work-more__count">{t('work.moreCount').replace('{n}', more.length)}</span>
          </div>
          <ul className="work-more__grid">
            {more.map((project) => (
              <Reveal as="li" key={project.id} className="work__item">
                <ProjectCard project={project} tag="article" compact />
              </Reveal>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
