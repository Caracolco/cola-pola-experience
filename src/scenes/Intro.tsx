import { useLayoutEffect, useRef, useState } from 'react';
import { Cut } from '../components/Picture';
import { IconArrowDown, IconPlay } from '../components/Icons';
import { img } from '../lib/assets';
import { gsap, isLowPower, MOTION_OK } from '../lib/motion';
import { setUI } from '../lib/ui';
import { load, save } from '../lib/storage';
import { play } from '../lib/sound';
import { votes } from '../lib/votes';
import type { Verdict } from '../data/tribunal';
import { DEBATES } from '../data/content';

const DOODLES = [
  { id: 'doodle-pizza', cls: 'd1', depth: 0.9 },
  { id: 'doodle-taco', cls: 'd2', depth: 0.5 },
  { id: 'doodle-hamburguesa', cls: 'd3', depth: 1.2 },
  { id: 'doodle-papas', cls: 'd4', depth: 0.7 },
  { id: 'doodle-perro', cls: 'd5', depth: 0.4 },
  { id: 'doodle-pollo', cls: 'd6', depth: 1 },
];

/** Primer debate votable desde el hero: el voto se guarda en el marcador local de la sala (mismo sondeo que el modo presentación). */
function HeroVote() {
  const [mine, setMine] = useState<Verdict | null>(() => load<Verdict | null>('cp:hero-vote', null));
  const cast = (v: Verdict) => {
    if (mine) return;
    void votes().vote('pizza-pina', v);
    save('cp:hero-vote', v);
    setMine(v);
    play(v === 'perfecta' ? 'pop' : 'stamp');
  };
  return (
    <div className="intro__vote" role="group" aria-labelledby="intro-vote-q">
      <p id="intro-vote-q" className="intro__vote-q">
        Arranquemos: <b>¿la pizza lleva piña?</b>
      </p>
      <div className="intro__vote-row" aria-live="polite">
        {mine ? (
          <p className={`intro__vote-done is-${mine}`}>
            Tu veredicto: <b>{mine === 'perfecta' ? 'combinación perfecta' : 'completamente impresentable'}</b>. Quedó en el marcador de la sala.
          </p>
        ) : (
          <>
            <button type="button" className="intro__vote-btn is-perfecta" onClick={() => cast('perfecta')}>
              Perfecta
            </button>
            <button type="button" className="intro__vote-btn is-impresentable" onClick={() => cast('impresentable')}>
              Impresentable
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** Escena 1 — Apertura cinematográfica con la lata oficial en 2.5D. */
export function Intro({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (!ready || !root.current) return;
    const el = root.current;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from('.intro__can', { yPercent: 40, rotate: -14, scale: 0.8, opacity: 0, duration: 1.6 })
        .from('.intro__doodle', { scale: 0.3, opacity: 0, rotate: (i) => (i % 2 ? 30 : -30), stagger: 0.06, duration: 1.2 }, 0.25)
        .from('.intro__line', { yPercent: 110, duration: 1.1, stagger: 0.09 }, 0.35)
        .from('.intro__lede, .intro__actions, .intro__vote, .intro__cue', { y: 24, opacity: 0, stagger: 0.08, duration: 0.9 }, 0.9)
        .fromTo('.intro__shine', { backgroundPosition: '100% 0%' }, { backgroundPosition: '0% 0%', duration: 1.6, ease: 'power2.inOut' }, 0.8);

      // brillo periódico sobre la lata (máscara con la silueta real de la lata)
      gsap.fromTo('.intro__shine', { backgroundPosition: '100% 0%' }, { backgroundPosition: '0% 0%', duration: 1.8, ease: 'power2.inOut', repeat: -1, repeatDelay: 4.2, delay: 3, immediateRender: false });

      // salida con el scroll: la lata sube y se aleja hacia el debate
      gsap.to('.intro__stage', {
        yPercent: -18,
        scale: 0.86,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to('.intro__copy', {
        yPercent: -30,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: el, start: '30% top', end: 'bottom top', scrub: true },
      });

      if (isLowPower()) return;
      // parallax 2.5D con puntero / giroscopio
      const can = el.querySelector<HTMLElement>('.intro__can');
      const doodles = Array.from(el.querySelectorAll<HTMLElement>('.intro__doodle'));
      const rx = gsap.quickTo(can, 'rotationX', { duration: 0.8, ease: 'power3.out' });
      const ry = gsap.quickTo(can, 'rotationY', { duration: 0.8, ease: 'power3.out' });
      const movers = doodles.map((d) => ({
        x: gsap.quickTo(d, 'x', { duration: 1.1, ease: 'power3.out' }),
        y: gsap.quickTo(d, 'y', { duration: 1.1, ease: 'power3.out' }),
        k: Number(d.dataset.depth || 1),
      }));
      const move = (nx: number, ny: number) => {
        ry(nx * 16);
        rx(-ny * 10);
        movers.forEach((m) => {
          m.x(nx * 40 * m.k);
          m.y(ny * 30 * m.k);
        });
      };
      const onMove = (e: PointerEvent) => move(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
      window.addEventListener('pointermove', onMove, { passive: true });
      return () => window.removeEventListener('pointermove', onMove);
    });
    return () => mm.revert();
  }, [ready]);

  const questions = DEBATES.map((d) => d.q);

  return (
    <section id="inicio" ref={root} className="intro" aria-labelledby="intro-title" data-chapter="inicio">
      <div className="intro__stage" aria-hidden="true">
        {DOODLES.map((d) => (
          <div key={d.id} className={`intro__doodle intro__doodle--${d.cls}`} data-depth={d.depth}>
            <Cut id={d.id} alt="" sizes="(max-width: 700px) 30vw, 16vw" eager />
          </div>
        ))}
        <div className="intro__canwrap">
          <div className="intro__can">
            <Cut id="lata" alt="" sizes="(max-width: 700px) 60vw, 34vw" eager className="intro__canimg" />
            {/* la máscara CSS no carga desde file:// (demo de doble clic): ahí se omite el barrido de luz */}
            {window.location.protocol !== 'file:' && (
              // URL absoluta: un url() relativo dentro de una variable CSS se resuelve contra la carpeta del CSS (assets/), no del sitio
              <span className="intro__shine" style={{ ['--can-mask' as string]: `url("${new URL(img('brand/lata-900.webp'), document.baseURI).href}")` }} />
            )}
          </div>
          <span className="intro__floor" />
        </div>
      </div>

      <div className="intro__copy">
        <h1 id="intro-title" className="intro__title">
          <span className="intro__mask"><span className="intro__line">Todos tenemos una</span></span>
          <span className="intro__mask"><span className="intro__line">combinación perfecta.</span></span>
          <span className="intro__mask"><span className="intro__line intro__line--yellow">Y todos la defendemos.</span></span>
        </h1>
        <p className="intro__lede">
          <strong>La combinación perfecta, a nuestra manera.</strong> Una propuesta de PRISA Media para Cola &amp; Pola.
        </p>
        <div className="intro__actions">
          <a className="btn btn--primary" href="#debate">
            Vivir la experiencia <IconArrowDown />
          </a>
          <button type="button" className="btn btn--ghost" onClick={() => setUI({ video: true })}>
            <IconPlay /> Ver video de 45 segundos
          </button>
        </div>
        <HeroVote />
      </div>

      <a className="intro__cue" href="#debate" aria-label="Bajar al debate">
        <span />
      </a>

      <div className="intro__ticker band ticker" aria-hidden="true">
        <div className="ticker__track">
          {[...questions, ...questions].map((q, i) => (
            <span key={i}>{q}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
