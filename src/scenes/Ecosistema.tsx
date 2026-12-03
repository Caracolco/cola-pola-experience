import { useLayoutEffect, useRef } from 'react';
import { Cut, Photo } from '../components/Picture';
import { IconInfo, IconMic, IconPlay } from '../components/Icons';
import { FORMAT_ORDER, STATIONS, type StationId } from '../data/content';
import { gsap, MOTION_OK, prefersReducedMotion } from '../lib/motion';
import { play } from '../lib/sound';
import { setUI, useUI } from '../lib/ui';

/** Escena 7 — Ecosistema de medios con selector de emisora (ninguna se da por contratada). */
export function Ecosistema() {
  const root = useRef<HTMLElement>(null);
  const stationId = useUI((s) => s.station);
  const station = STATIONS.find((s) => s.id === stationId)!;

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from('.eco__tile', {
        y: 100,
        rotate: (i) => (i % 2 ? 5 : -5),
        opacity: 0,
        stagger: 0.07,
        duration: 1,
        scrollTrigger: { trigger: '.eco__wall', start: 'top 80%' },
      });
    });
    return () => mm.revert();
  }, []);

  const choose = (id: StationId) => {
    if (id === stationId) return;
    play('whoosh');
    setUI({ station: id });
    if (!prefersReducedMotion()) {
      gsap.fromTo('.eco__tile', { rotateY: 90, opacity: 0 }, { rotateY: 0, opacity: 1, duration: 0.6, stagger: 0.04, ease: 'power3.out' });
      gsap.fromTo('.eco__tone', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 });
    }
  };

  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const i = STATIONS.findIndex((s) => s.id === stationId);
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const n = STATIONS[(i + (e.key === 'ArrowRight' ? 1 : STATIONS.length - 1)) % STATIONS.length];
      choose(n.id);
      (e.currentTarget.querySelector(`[data-id="${n.id}"]`) as HTMLButtonElement | null)?.focus();
    }
  };

  return (
    <section
      id="ecosistema"
      ref={root}
      className="eco scene"
      aria-labelledby="eco-title"
      data-chapter="ecosistema"
      style={{ '--st-accent': station.accent, '--st-ink': station.ink, '--st-panel': station.panel } as React.CSSProperties}
    >
      <div className="eco__head">
        <h2 id="eco-title" className="scene__title">
          Una conversación, <span className="hl">todo un ecosistema</span>
        </h2>
        <p className="lede">Elige la emisora y mira cómo cambia el tono. Cola &amp; Pola siempre al centro.</p>
        <p className="disclaimer">
          <IconInfo /> Posibilidades creativas, no entregables confirmados. Ninguna emisora se da por contratada.
        </p>
      </div>

      <div className="eco__tabs" role="tablist" aria-label="Emisora" onKeyDown={onKey}>
        {STATIONS.map((s) => (
          <button
            key={s.id}
            data-id={s.id}
            type="button"
            role="tab"
            aria-selected={s.id === stationId}
            aria-controls="eco-panel"
            tabIndex={s.id === stationId ? 0 : -1}
            className="eco__tab"
            onClick={() => choose(s.id)}
          >
            <Cut id={s.logo} alt={s.name} sizes="160px" />
          </button>
        ))}
      </div>

      <div id="eco-panel" role="tabpanel" aria-label={`Propuesta con ${station.name}`} className="eco__panel">
        <div className="eco__tone">
          <p className="eco__hook">{station.hook}</p>
          <p className="copy">{station.tone}</p>
        </div>

        <div className="eco__wall">
          {FORMAT_ORDER.map((f, i) => (
            <figure key={f.id} className={`eco__tile eco__tile--${f.id} t${i}`}>
              <div className="eco__media">
                <Photo id={f.photo} alt="" sizes="(max-width: 700px) 45vw, 18vw" />
                <span className="eco__brand">
                  <Cut id="logo-colapola" alt="" sizes="64px" />
                  <Cut id={station.logo} alt="" sizes="64px" className="eco__stlogo" />
                </span>
                {(f.id === 'vertical' || f.id === 'clips') && (
                  <span className="eco__play" aria-hidden="true">
                    <IconPlay />
                  </span>
                )}
                {f.id === 'radio' && (
                  <span className="eco__onair" aria-hidden="true">
                    <IconMic /> Al aire
                  </span>
                )}
                {f.id === 'encuesta' && (
                  <span className="eco__poll" aria-hidden="true">
                    <i>Perfecta</i>
                    <i>Impresentable</i>
                  </span>
                )}
              </div>
              <figcaption>
                <b>{f.label}</b>
                <span>{station.formats[f.id]}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
