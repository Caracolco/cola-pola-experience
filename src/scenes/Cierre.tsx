import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Cut } from '../components/Picture';
import { Stamp } from '../components/Stamp';
import { comboNickname, type Combo, type Verdict } from '../data/tribunal';
import { load } from '../lib/storage';
import { IconPlay, IconReset } from '../components/Icons';
import { CONFIDENTIALITY, LEGAL_LINES } from '../data/content';
import { goToChapter } from '../lib/beats';
import { gsap, MOTION_OK } from '../lib/motion';
import { setUI } from '../lib/ui';

/** Escena 8 — Cierre comercial. */
export function Cierre() {
  const root = useRef<HTMLElement>(null);
  // eco del Tribunal: si la persona ya dio un veredicto, el cierre se lo devuelve
  const [mine, setMine] = useState<{ combo: Combo; verdict: Verdict } | null>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        const s = load<{ combo?: Combo; verdict?: Verdict | null } | null>('cp:tribunal', null);
        setMine(s?.combo && s.verdict ? { combo: s.combo, verdict: s.verdict } : null);
      },
      { rootMargin: '0px 0px 40% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 65%' } });
      tl.from('.close__line', { yPercent: 110, duration: 1.1, stagger: 0.12 })
        .from('.close__can', { y: 200, rotate: 18, opacity: 0, duration: 1.4 }, 0.1)
        .from('.close__doodle', { scale: 0, rotate: (i) => (i % 2 ? 40 : -40), stagger: 0.08, duration: 1, ease: 'back.out(1.6)' }, 0.3)
        .from('.close__sub, .close__brands, .close__actions', { y: 30, opacity: 0, stagger: 0.1, duration: 0.8 }, 0.6);
      gsap.to('.close__doodle', { y: -60, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="cierre" ref={root} className="close" aria-labelledby="close-title" data-chapter="cierre">
      <div className="close__stage">
        <div className="close__doodles" aria-hidden="true">
          {['taco', 'hamburguesa', 'perro', 'pollo'].map((d, i) => (
            <Cut key={d} id={`doodle-${d}`} alt="" sizes="18vw" className={`close__doodle c${i}`} />
          ))}
        </div>
        <h2 id="close-title" className="close__title">
          <span className="close__mask"><span className="close__line">Diferentes gustos.</span></span>
          <span className="close__mask"><span className="close__line hl">Una gran conversación.</span></span>
        </h2>
        <div className="close__can" aria-hidden="true">
          <Cut id="lata" alt="" sizes="(max-width: 700px) 46vw, 22vw" />
        </div>
        <p className="close__sub">La combinación perfecta, a nuestra manera.</p>
        {mine && (
          <p className="close__callback">
            <Stamp verdict={mine.verdict} size="3.6rem" label={false} />
            <span>
              Tu veredicto en el Tribunal: <b>{comboNickname(mine.combo)}</b>,{' '}
              {mine.verdict === 'perfecta' ? 'combinación perfecta' : 'completamente impresentable'}.
            </span>
          </p>
        )}
        <div className="close__brands">
          <Cut id="logo-colapola" alt="Cola & Pola" sizes="200px" className="close__logo" />
          <span aria-hidden="true">×</span>
          <Cut id="logo-prisa-blanco" alt="PRISA Media" sizes="260px" className="close__prisa" />
        </div>
        <div className="close__actions">
          <button type="button" className="btn btn--primary" onClick={() => setUI({ video: true })}>
            <IconPlay /> Ver el video otra vez
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => goToChapter('tribunal')}>
            Volver al Tribunal
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => goToChapter('inicio')}>
            <IconReset /> Repetir la experiencia
          </button>
        </div>
      </div>

      <footer className="colophon">
        <div className="colophon__legal">
          {LEGAL_LINES.map((l) => (
            <p key={l}>{l}</p>
          ))}
          <p>Contenido dirigido exclusivamente a mayores de 18 años. Textos legales sujetos a revisión jurídica del anunciante.</p>
        </div>
        <div className="colophon__notes">
          <p>
            <b>Qué es esto.</b> Propuesta comercial y demostración tecnológica de PRISA Media Colombia para Cola &amp; Pola. No es una campaña
            pública. Las emisoras se muestran como alternativas de implementación; ninguna se da por contratada. Los mockups, reacciones y
            resultados del Tribunal son conceptuales o simulados.
          </p>
          <p>
            <b>Imágenes.</b> Logotipos, lata y fotografías de cabina provienen de la propuesta original. La fotografía gastronómica fue generada
            con IA (FLUX.1 [schnell]) para esta demostración.
          </p>
        </div>
        <details className="colophon__conf">
          <summary>Propiedad y confidencialidad</summary>
          <p>{CONFIDENTIALITY}</p>
        </details>
      </footer>
    </section>
  );
}
