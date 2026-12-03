import { useLayoutEffect, useRef, useState } from 'react';
import { Cut } from '../components/Picture';
import { Phone } from '../components/Phone';
import { Stamp } from '../components/Stamp';
import { IconBlind, IconInfo, IconPlay, IconShuffle } from '../components/Icons';
import { INGREDIENTS, getBase, type Verdict } from '../data/tribunal';
import { gsap, MOTION_OK, prefersReducedMotion } from '../lib/motion';
import { img, media } from '../lib/assets';
import { play } from '../lib/sound';

const TRAYS: { base: string; ings: string[]; verdict: Verdict; guesses: string[] }[] = [
  { base: 'chicharron', ings: ['arequipe', 'limon'], verdict: 'impresentable', guesses: ['¿Esto es… dulce?', '¡Sabe a novena con fritanga!'] },
  { base: 'arepa', ings: ['bocadillo', 'queso'], verdict: 'perfecta', guesses: ['Crocante por fuera…', '¿Bocadillo? ¡Lo sabía!'] },
  { base: 'pizza', ings: ['maduro', 'maiz'], verdict: 'perfecta', guesses: ['Hay algo dulce aquí…', '¿Maduro en la pizza? Me rindo.'] },
];

type Phase = 'covered' | 'tasting' | 'named' | 'verdict';

/** Escena 6 — Extensión adicional: la prueba a ciegas. */
export function PruebaCiegas() {
  const root = useRef<HTMLElement>(null);
  const [tray, setTray] = useState(0);
  const [phase, setPhase] = useState<Phase>('covered');
  const [refPlaying, setRefPlaying] = useState(false);
  const t = TRAYS[tray];
  const items = [t.base, ...t.ings];

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from('.blind__title > *', { yPercent: 100, opacity: 0, stagger: 0.1, duration: 1, scrollTrigger: { trigger: el, start: 'top 70%' } });
      gsap.from('.blind__cloche', { y: -120, opacity: 0, duration: 1.2, ease: 'bounce.out', scrollTrigger: { trigger: '.blind__table', start: 'top 75%' } });
    });
    return () => mm.revert();
  }, []);

  const animate = (fn: () => void) => {
    fn();
  };

  const lift = () =>
    animate(() => {
      play('reveal');
      if (!prefersReducedMotion()) {
        gsap.to('.blind__cloche', { y: '-75%', rotate: -10, opacity: 0, duration: 0.9, ease: 'power3.in' });
        gsap.fromTo('.blind__bite', { scale: 0, y: 40 }, { scale: 1, y: 0, stagger: 0.12, duration: 0.7, ease: 'back.out(1.8)', delay: 0.45 });
      }
      setPhase('tasting');
    });

  const name = () => {
    play('pop');
    setPhase('named');
  };

  const judge = () => {
    setPhase('verdict');
    requestAnimationFrame(() => {
      if (!prefersReducedMotion()) {
        gsap.fromTo('.blind__stamp', { scale: 3, rotate: -35, opacity: 0 }, { scale: 1, rotate: -10, opacity: 1, duration: 0.4, ease: 'expo.in', onComplete: () => play('stamp') });
      } else play('stamp');
    });
  };

  const next = () => {
    setTray((tray + 1) % TRAYS.length);
    setPhase('covered');
    if (!prefersReducedMotion()) gsap.fromTo('.blind__cloche', { y: -160, opacity: 0, rotate: 0 }, { y: 0, opacity: 1, rotate: 0, duration: 0.9, ease: 'bounce.out' });
    else gsap.set('.blind__cloche', { clearProps: 'all' });
  };

  const label = (id: string, i: number) => (i === 0 ? getBase(id)?.label : INGREDIENTS[id]?.label);

  return (
    <section id="ciegas" ref={root} className="blind scene" aria-labelledby="blind-title" data-chapter="ciegas">
            <div className="blind__grid">
        <div className="blind__copy">
          <h2 id="blind-title" className="blind__title">
            <span>La prueba</span>
            <span className="hl">a ciegas</span>
          </h2>
          <p className="tag blind__badge">Extensión adicional de la campaña</p>
          <p className="lede">
            Las combinaciones más polémicas de la audiencia llegan a cabina. Los talentos prueban sin ver, adivinan qué están comiendo,
            defienden su posición y deciden.
          </p>
          <p className="copy blind__note">Lo único que tienen claro: con Cola &amp; Pola se puede acompañar cualquier combinación.</p>
        </div>

        <div className="blind__table" aria-live="polite">
          <div className={`blind__stagewrap is-${phase}`}>
            <div className="blind__plate">
              {phase !== 'covered' &&
                items.map((id, i) => (
                  <figure key={`${tray}-${id}`} className={`blind__bite b${i}`}>
                    <Cut id={i === 0 ? `base-${id}` : `ing-${id}`} alt={phase === 'tasting' ? 'Ingrediente misterioso' : label(id, i) ?? ''} sizes="180px" />
                    <figcaption className="tag">{phase === 'tasting' ? '¿?' : label(id, i)}</figcaption>
                  </figure>
                ))}
            </div>
            <img className="blind__cloche" src={img('cut/cloche-512.webp')} srcSet={`${img('cut/cloche-256.webp')} 256w, ${img('cut/cloche-512.webp')} 512w, ${img('cut/cloche-900.webp')} 900w`} sizes="(max-width: 700px) 70vw, 32vw" alt={phase === 'covered' ? 'Bandeja tapada con una campana metálica' : ''} width={956} height={652} loading="lazy" />
            {phase === 'verdict' && <Stamp verdict={t.verdict} className="blind__stamp" size="clamp(8rem, 16vw, 12rem)" />}
          </div>

          <div className="blind__reaction" aria-hidden={phase === 'covered'}>
            {phase === 'tasting' && <span className="tag tag--white">“{t.guesses[0]}”</span>}
            {phase === 'named' && <span className="tag tag--white">“{t.guesses[1]}”</span>}
          </div>

          <div className="blind__controls">
            {phase === 'covered' && (
              <button type="button" className="btn btn--primary" onClick={lift}>
                <IconBlind /> Destapar a ciegas
              </button>
            )}
            {phase === 'tasting' && (
              <button type="button" className="btn btn--primary" onClick={name}>
                Revelar ingredientes
              </button>
            )}
            {phase === 'named' && (
              <button type="button" className="btn btn--primary" onClick={judge}>
                Dar el veredicto
              </button>
            )}
            {phase === 'verdict' && (
              <button type="button" className="btn btn--ghost" onClick={next}>
                <IconShuffle /> Otra bandeja
              </button>
            )}
          </div>
          <p className="disclaimer">
            <IconInfo /> Recreación conceptual de la dinámica en cabina.
          </p>
        </div>

        <div className="blind__ref">
          <Phone className="blind__refphone" label="Video de referencia de formato: Rock N' Gol de Radioacktiva">
            {refPlaying ? (
              <video className="blind__refvideo" src={media('referencia-rock-n-gol.mp4')} controls autoPlay playsInline preload="none" />
            ) : (
              <button type="button" className="blind__refposter" onClick={() => setRefPlaying(true)} aria-label="Reproducir video de referencia Rock N' Gol (con sonido)">
                <img src={img('brand/poster-referencia.webp')} alt="" loading="lazy" width={540} height={960} />
                <span className="blind__refplay">
                  <IconPlay />
                </span>
              </button>
            )}
          </Phone>
          <p className="blind__refcap">
            <b>Referencia de formato en vivo.</b> Rock N’ Gol, Radioacktiva. Material incluido en la propuesta original.
          </p>
        </div>
      </div>
    </section>
  );
}
