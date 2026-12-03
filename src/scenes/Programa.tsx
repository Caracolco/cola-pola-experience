import { useLayoutEffect, useRef } from 'react';
import { Cut, Photo } from '../components/Picture';
import { Stamp } from '../components/Stamp';
import { IconInfo, IconMic } from '../components/Icons';
import { registerBeats } from '../lib/beats';
import { gsap, MOTION_OK, ScrollTrigger } from '../lib/motion';
import { play } from '../lib/sound';

const STEPS = [
  { t: 'Se presenta la combinación', d: 'Se comparte la propuesta enviada por el oyente.' },
  { t: 'Empieza el debate', d: 'Los talentos defienden o cuestionan la combinación según sus propios gustos.' },
  { t: 'Llega el veredicto', d: 'Cada propuesta recibe una calificación final.' },
];

function Wave({ bars = 28, className = '' }: { bars?: number; className?: string }) {
  return (
    <span className={`wave ${className}`} aria-hidden="true">
      {Array.from({ length: bars }, (_, i) => (
        <i key={i} style={{ '--d': `${(i * 37) % 11 / 10}s`, '--h': `${30 + ((i * 53) % 70)}%` } as React.CSSProperties} />
      ))}
    </span>
  );
}

/** Escena 5 — El programa: juzgando las combinaciones en cabina. */
export function Programa() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      el.classList.add('is-animated');
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      const setStep = (n: number) => () => {
        el.dataset.step = String(n);
      };
      tl.addLabel('beat0')
        .call(setStep(0), [], 0)
        .from('.show__ticket', { y: 80, rotate: -8, opacity: 0, duration: 0.6 })
        .from('.show__combo img', { scale: 0, rotate: -30, stagger: 0.08, duration: 0.6, ease: 'back.out(1.7)' }, '<0.1')
        .to({}, { duration: 0.6 })
        .addLabel('beat1')
        .call(setStep(1))
        .to('.show__onair', { '--lit': 1, duration: 0.2 }, 'beat1')
        .to(
          '.show__ticket',
          {
            // escritorio: el tiquete se corre a la derecha y deja sitio a la voz A; móvil: se encoge al centro
            scale: () => (window.innerWidth < 960 ? 0.62 : 0.78),
            xPercent: () => (window.innerWidth < 960 ? 0 : 22),
            yPercent: () => (window.innerWidth < 960 ? 0 : -10),
            duration: 0.6,
          },
          'beat1',
        )
        .from('.show__voice--a', { xPercent: -120, opacity: 0, duration: 0.6 }, 'beat1+=0.1')
        .from('.show__voice--b', { xPercent: 120, opacity: 0, duration: 0.6 }, 'beat1+=0.25')
        .to({}, { duration: 0.8 })
        .addLabel('beat2')
        .call(setStep(2))
        .to('.show__voice', { opacity: 0, y: 12, duration: 0.3 }, 'beat2')
        .fromTo('.show__verdict .stamp--perfecta', { scale: 3.2, rotate: -40, opacity: 0 }, {
          scale: 1, rotate: -12, opacity: 1, duration: 0.45, ease: 'expo.in',
          onComplete: () => play('stamp'),
        }, 'beat2+=0.1')
        .fromTo('.show__stage', { x: 0 }, { x: 8, duration: 0.05, yoyo: true, repeat: 5, ease: 'none' }, 'beat2+=0.55')
        .from('.show__alt', { y: 30, opacity: 0, duration: 0.5 }, 'beat2+=0.7')
        .to({}, { duration: 0.8 });

      const wrap = gsap.timeline({
        scrollTrigger: {
          trigger: el.querySelector('.show__pin'),
          start: 'top top',
          end: () => `+=${window.innerHeight * 3.2}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      wrap.add(tl);
      const st = wrap.scrollTrigger as ScrollTrigger;
      const off = registerBeats('programa', () =>
        ['beat0', 'beat1', 'beat2'].map((k) => st.start + ((st.end - st.start) * (tl.labels[k] + (k === 'beat0' ? 0.75 : 0.35))) / tl.duration()),
      );
      return () => {
        off();
        el.classList.remove('is-animated');
        delete el.dataset.step;
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="programa" ref={root} className="show" aria-labelledby="show-title" data-chapter="programa">
      <div className="show__pin">
        <div className="show__bg" aria-hidden="true">
          <Photo id="hero-cabina" alt="" sizes="100vw" />
        </div>
        <div className="show__grid">
          <div className="show__side">
            <h2 id="show-title" className="show__title">
              El programa:
              <span className="hl"> juzgando las combinaciones</span>
            </h2>
            <p className="show__lede">Los talentos las ponen sobre la mesa y deciden si estamos frente a una combinación perfecta…</p>
            <ol className="show__steps">
              {STEPS.map((s, i) => (
                <li key={s.t} className={`show__step s${i}`}>
                  <span className="show__stepn" aria-hidden="true">{i + 1}</span>
                  <span>
                    <b>{s.t}</b>
                    {s.d}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="show__stage" aria-live="polite">
            <span className="show__onair" aria-hidden="true">
              <IconMic /> Al aire
            </span>
            <div className="show__ticket">
              <p className="show__combo-name">Hamburguesa con huevo y maduro</p>
              <span className="show__from">Enviada por un oyente · ejemplo</span>
              <div className="show__combo">
                <Cut id="base-hamburguesa" alt="Hamburguesa" sizes="220px" />
                <Cut id="ing-huevo" alt="Huevo" sizes="120px" />
                <Cut id="ing-maduro" alt="Maduro" sizes="140px" />
              </div>
            </div>
            <div className="show__voice show__voice--a">
              <span className="show__who">Talento A</span>
              <Wave />
              <span className="tag tag--white">“¡El maduro le da el toque!”</span>
            </div>
            <div className="show__voice show__voice--b">
              <span className="show__who">Talento B</span>
              <Wave className="wave--b" />
              <span className="tag tag--white">“¡El huevo le roba el show a la carne!”</span>
            </div>
            <div className="show__verdict">
              <Stamp verdict="perfecta" size="clamp(9rem, 20vw, 15rem)" />
              <p className="show__alt">
                <Stamp verdict="impresentable" size="4.5rem" label={false} />
                <span>
                  El otro veredicto posible: <b>Completamente impresentable</b>.
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="show__ref scene">
        <p className="disclaimer">
          <IconInfo /> Recreación conceptual: sin voces ni rostros de talentos reales. Las fotos de abajo son referencia de la propuesta original.
        </p>
        <div className="show__refs">
          {[1, 2, 3].map((i) => (
            <Photo key={i} id={`pptx-cabina-${i}`} alt={`Cabina de radio de PRISA Media, imagen de referencia ${i} de la propuesta original`} sizes="(max-width: 700px) 80vw, 26vw" />
          ))}
        </div>
      </div>
    </section>
  );
}
