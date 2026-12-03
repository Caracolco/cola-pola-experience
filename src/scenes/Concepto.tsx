import { useLayoutEffect, useRef } from 'react';
import { Cut, Photo } from '../components/Picture';
import { Stamp } from '../components/Stamp';
import { Phone } from '../components/Phone';
import { IconPlay } from '../components/Icons';
import { FLOW } from '../data/content';
import { registerBeats } from '../lib/beats';
import { gsap, MOTION_OK } from '../lib/motion';

function FlowVisual({ id }: { id: string }) {
  switch (id) {
    case 'audiencia':
      return <Photo id="pptx-celular" alt="Persona adulta sonriendo mientras usa su celular (foto de la propuesta original)" sizes="200px" className="flow__photo" />;
    case 'combinaciones':
      return (
        <div className="flow__combo">
          <Cut id="base-pizza" alt="Pizza" sizes="180px" />
          <Cut id="ing-pina" alt="Piña" sizes="110px" className="flow__combo-ing" />
        </div>
      );
    case 'talentos':
      return <Photo id="hero-cabina" alt="Cabina de radio con dos micrófonos" sizes="220px" className="flow__photo flow__photo--wide" />;
    case 'debate':
      return (
        <div className="flow__stamps">
          <Stamp verdict="perfecta" size="7.5rem" />
          <Stamp verdict="impresentable" size="7.5rem" />
        </div>
      );
    default:
      return (
        <Phone className="flow__phone" label="Video vertical conceptual">
          <Photo id="hero-hamburguesa-huevo" alt="" sizes="140px" className="flow__phone-photo" />
          <span className="flow__phone-play" aria-hidden="true">
            <IconPlay />
          </span>
        </Phone>
      );
  }
}

/** Escena 3 — El gran concepto y su mecánica. */
export function Concepto() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const reveal = el.querySelector('.concept__reveal')!;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: reveal, start: 'top top', end: () => `+=${window.innerHeight * 1.4}`, pin: true, scrub: 0.5, invalidateOnRefresh: true },
      });
      // el titular arranca comprimido y visible: la palabra "se estira" hasta su forma final
      tl.fromTo('.concept__la', { rotate: 4, scale: 0.9 }, { rotate: -2, scale: 1, duration: 0.4 })
        .fromTo('.concept__perfecta', { '--w': 64, scale: 1.06 }, { '--w': 118, scale: 1, duration: 1, ease: 'expo.out' }, 0.1)
        .from('.concept__manera', { yPercent: 80, opacity: 0, rotate: -6, duration: 0.5 }, 0.6)
        .from('.concept__can', { yPercent: 50, rotate: 12, opacity: 0, duration: 0.8 }, 0.4)
        .from('.concept__lede', { y: 30, opacity: 0, duration: 0.4 }, 0.9)
        .to({}, { duration: 0.4 });

      const st = tl.scrollTrigger!;
      const off = registerBeats('concepto', () => [st.start + (st.end - st.start) * 0.5, st.end - 2, Math.round((el.querySelector('.flow') as HTMLElement).getBoundingClientRect().top + window.scrollY - 40)]);

      // la línea de la mecánica se dibuja con el scroll
      const path = el.querySelector<SVGPathElement>('.flow__line path');
      if (path) {
        const len = path.getTotalLength();
        gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: { trigger: '.flow', start: 'top 75%', end: 'bottom 60%', scrub: true },
        });
      }
      gsap.from('.flow__node', {
        y: 60,
        opacity: 0,
        stagger: 0.12,
        duration: 1,
        scrollTrigger: { trigger: '.flow', start: 'top 70%' },
      });
      return off;
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="concepto" ref={root} className="concept" aria-labelledby="concept-title" data-chapter="concepto">
      <div className="concept__reveal">
        <div className="concept__doodles" aria-hidden="true">
          <Cut id="doodle-papas" alt="" sizes="20vw" className="concept__d1" />
          <Cut id="doodle-pizza" alt="" sizes="20vw" className="concept__d2" />
        </div>
        <h2 id="concept-title" className="concept__title">
          <span className="concept__la tag">La combinación</span>
          <span className="concept__perfecta">Perfecta</span>
          <span className="concept__manera">a nuestra manera</span>
        </h2>
        <div className="concept__can" aria-hidden="true">
          <Cut id="lata" alt="" sizes="(max-width: 700px) 30vw, 16vw" />
        </div>
        <p className="concept__lede lede">
          Un plan de comunicación que invita a la audiencia adulta a compartir las combinaciones que considera perfectas para
          acompañar una Cola &amp; Pola, y las convierte en <strong className="hl">conversación</strong>.
        </p>
      </div>

      <div className="flow">
        <div className="flow__head">
          <h3 className="flow__title">Así se mueve la conversación</h3>
          <div className="flow__stations">
            <span>En</span>
            <Cut id="logo-los40" alt="LOS40" sizes="90px" className="flow__logo" />
            <span>,</span>
            <Cut id="logo-radioacktiva" alt="Radioacktiva" sizes="120px" className="flow__logo" />
            <span>o</span>
            <Cut id="logo-tropicana" alt="Tropicana" sizes="120px" className="flow__logo" />
          </div>
        </div>
        <svg className="flow__line" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M10 20 C 200 -10, 300 50, 500 20 S 800 -10, 990 20" />
        </svg>
        <ol className="flow__nodes">
          {FLOW.map((n, i) => (
            <li key={n.id} className="flow__node">
              <div className="flow__visual">
                <FlowVisual id={n.id} />
              </div>
              <h4 className="flow__name">
                <span className="flow__n" aria-hidden="true">{i + 1}</span>
                {n.title}
              </h4>
              <p className="flow__text">{n.line}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
