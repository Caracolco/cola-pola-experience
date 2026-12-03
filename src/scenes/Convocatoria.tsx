import { useLayoutEffect, useRef, useState } from 'react';
import { Cut, Photo } from '../components/Picture';
import { Phone } from '../components/Phone';
import { IconInfo } from '../components/Icons';
import { CATEGORIES, STATIONS } from '../data/content';
import { gsap, MOTION_OK } from '../lib/motion';
import { play } from '../lib/sound';
import { useUI } from '../lib/ui';

/** Escena 4 — Convocando sabores: categorías + mockups conceptuales de participación. */
export function Convocatoria() {
  const root = useRef<HTMLElement>(null);
  const phones = useRef<HTMLDivElement>(null);
  const [cat, setCat] = useState(CATEGORIES[0]);
  const stationId = useUI((s) => s.station);
  const station = STATIONS.find((s) => s.id === stationId)!;

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from('.convoca__chip', {
        y: 40,
        opacity: 0,
        rotate: (i) => (i % 2 ? 6 : -6),
        stagger: 0.05,
        duration: 0.9,
        scrollTrigger: { trigger: '.convoca__menu', start: 'top 80%' },
      });
      gsap.from('.convoca__phones .phone', {
        y: 120,
        rotate: (i) => [-8, 0, 8][i] ?? 0,
        opacity: 0,
        stagger: 0.12,
        duration: 1.2,
        scrollTrigger: { trigger: '.convoca__phones', start: 'top 85%' },
      });
    });
    return () => mm.revert();
  }, []);

  const pick = (c: (typeof CATEGORIES)[number]) => {
    if (c.id === cat.id) return;
    play('pop');
    setCat(c);
    if (phones.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(phones.current.querySelectorAll('.phone__screen > *'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.03 });
    }
  };

  return (
    <section id="convocatoria" ref={root} className="convoca scene" aria-labelledby="convoca-title" data-chapter="convocatoria">
      <div className="convoca__grid">
        <div className="convoca__intro">
          <h2 id="convoca-title" className="scene__title">
            Convocando <span className="hl">sabores</span>
          </h2>
          <p className="lede">
            Las opiniones nunca son iguales. La audiencia será la protagonista: nos enviará sus combinaciones más particulares
            para acompañar Cola &amp; Pola.
          </p>
          <p className="disclaimer convoca__disclaimer">
            <IconInfo /> Mockups conceptuales: no son publicaciones reales ni opiniones de oyentes.
          </p>
          <div className="convoca__menu" role="group" aria-label="Categorías de la convocatoria">
            {CATEGORIES.map((c, i) => (
              <button
                key={c.id}
                type="button"
                className="convoca__chip tag"
                style={{ '--rot': `${[-2, 1.5, -1, 2, -1.5, 1, -2.5, 1.8][i]}deg` } as React.CSSProperties}
                aria-pressed={c.id === cat.id}
                onClick={() => pick(c)}
              >
                {c.label}
              </button>
            ))}
          </div>
          <p className="convoca__next">
            Las mejores, más extrañas y más polémicas serán <strong>las protagonistas de la siguiente etapa.</strong>
          </p>
        </div>

        <div className="convoca__phones" ref={phones} aria-live="polite">
          <Phone className="convoca__phone convoca__phone--story" label={`Historia conceptual: convocatoria de ${station.name}`}>
            <Photo id={cat.photo} alt="" sizes="260px" className="story__bg" />
            <div className="story__top">
              <span className="story__bars" aria-hidden="true"><i /><i /><i /></span>
              <span className="story__who">
                <Cut id={station.logo} alt="" sizes="40px" className="story__avatar" />
                <b>{station.name}</b> × Cola &amp; Pola
              </span>
            </div>
            <div className="story__sticker">
              <p>¿Cuál es tu combinación perfecta para acompañar una Cola &amp; Pola?</p>
              <span className="story__answer">{cat.sample}</span>
            </div>
          </Phone>

          <Phone className="convoca__phone convoca__phone--feed" label="Comentarios conceptuales de la audiencia">
            <div className="feed">
              <p className="feed__title">{cat.label}</p>
              <ul className="feed__list">
                {cat.comments.map((c, i) => (
                  <li key={c}>
                    <span className={`feed__avatar a${i}`} aria-hidden="true" />
                    <span>
                      <b>Oyente {i + 1}</b>
                      {c}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="feed__dish">
                <Photo id={cat.photo} alt="" sizes="220px" />
              </div>
            </div>
          </Phone>

          <Phone className="convoca__phone convoca__phone--form" label={`Formulario conceptual en el canal de ${station.name}`}>
            <div className="sform">
              <Cut id={station.logo} alt={station.name} sizes="120px" className="sform__logo" />
              <p className="sform__title">Envía tu combinación</p>
              <span className="sform__field">{cat.label}</span>
              <span className="sform__field sform__field--area">{cat.sample}</span>
              <span className="sform__check">Confirmo que soy mayor de 18 años</span>
              <span className="sform__btn">Enviar a la cabina</span>
            </div>
          </Phone>
        </div>
      </div>
    </section>
  );
}
