import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Cut } from '../components/Picture';
import { Stamp } from '../components/Stamp';
import { QRCode, siteUrl } from '../components/QRCode';
import { useTallies } from '../components/useTallies';
import { IconArrowLeft, IconArrowRight, IconCheck, IconDownload, IconInfo, IconReset, IconShare } from '../components/Icons';
import {
  BASES,
  INGREDIENTS,
  MAX_INGREDIENTS,
  POLEMICAS,
  comboKey,
  comboNickname,
  comboTitle,
  decodeCombo,
  demoResults,
  encodeCombo,
  getBase,
  type Combo,
  type Verdict,
} from '../data/tribunal';
import { gsap, MOTION_OK, prefersReducedMotion } from '../lib/motion';
import { renderPoster, type PosterFormat } from '../lib/poster';
import { play } from '../lib/sound';
import { load, save } from '../lib/storage';
import { votes } from '../lib/votes';

type Step = 0 | 1 | 2 | 3;
const STEPS = ['Elige la base', 'Ponle lo tuyo', 'Tu veredicto', 'Resultados y pieza'];
const SLOT_POS = [
  { x: '58%', y: '-6%', r: 12 },
  { x: '-14%', y: '52%', r: -10 },
  { x: '62%', y: '58%', r: 8 },
];

interface Saved {
  combo: Combo;
  verdict: Verdict | null;
  step: Step;
}

/** El Tribunal del Sabor — demo funcional: armar, juzgar, ver resultados simulados, crear y compartir la pieza. */
export function Tribunal() {
  const shared = useMemo(() => decodeCombo(window.location.search), []);
  const initial = useMemo<Saved>(
    () => (shared ? { combo: shared.combo, verdict: shared.verdict, step: shared.verdict ? 3 : 2 } : load<Saved>('cp:tribunal', { combo: { base: 'pizza', ingredients: ['pina'] }, verdict: null, step: 0 })),
    [shared],
  );
  const [combo, setCombo] = useState<Combo>(initial.combo);
  const [verdict, setVerdict] = useState<Verdict | null>(initial.verdict);
  const [step, setStep] = useState<Step>(initial.step);
  const [poster, setPoster] = useState<{ url: string; blob: Blob; format: PosterFormat } | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const plate = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const base = getBase(combo.base)!;
  const tallies = useTallies();

  useEffect(() => save('cp:tribunal', { combo, verdict, step }), [combo, verdict, step]);
  useEffect(
    () => () => {
      if (poster) URL.revokeObjectURL(poster.url);
    },
    [poster],
  );

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from('.court__title > *', { yPercent: 100, opacity: 0, stagger: 0.1, duration: 1, scrollTrigger: { trigger: el, start: 'top 70%' } });
    });
    return () => mm.revert();
  }, []);

  const pop = (sel: string) => {
    if (prefersReducedMotion() || !plate.current) return;
    requestAnimationFrame(() => {
      const t = plate.current?.querySelector(sel);
      if (t) gsap.fromTo(t, { scale: 0.2, rotate: -40, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.7, ease: 'back.out(2)' });
    });
  };

  const chooseBase = (id: string) => {
    if (id === combo.base) return;
    play('pop');
    // base nueva = combinación nueva: no arrastramos acompañamientos de la anterior
    setCombo({ base: id, ingredients: [] });
    setVerdict(null);
    setPoster(null);
    pop('.court__base');
  };

  const toggleIng = (id: string) => {
    const has = combo.ingredients.includes(id);
    if (!has && combo.ingredients.length >= MAX_INGREDIENTS) {
      setMsg(`Máximo ${MAX_INGREDIENTS} acompañamientos: quita uno para agregar otro.`);
      return;
    }
    setMsg('');
    play(has ? 'tick' : 'pop');
    setCombo({ ...combo, ingredients: has ? combo.ingredients.filter((i) => i !== id) : [...combo.ingredients, id] });
    setVerdict(null);
    setPoster(null);
    if (!has) pop(`[data-ing="${id}"]`);
  };

  const judge = (v: Verdict) => {
    setVerdict(v);
    votes().vote(comboKey(combo), v);
    if (!prefersReducedMotion()) {
      requestAnimationFrame(() =>
        gsap.fromTo('.court__stamp', { scale: 3.4, rotate: -45, opacity: 0 }, { scale: 1, rotate: -12, opacity: 1, duration: 0.42, ease: 'expo.in', onComplete: () => play('stamp') }),
      );
    } else play('stamp');
  };

  const makePoster = async (format: PosterFormat) => {
    setBusy(true);
    setMsg('');
    try {
      const blob = await renderPoster(combo, verdict, format);
      setPoster({ url: URL.createObjectURL(blob), blob, format });
    } catch {
      setMsg(
        window.location.protocol === 'file:'
          ? 'Abierta como archivo, el navegador no deja exportar la pieza. Para descargarla, abre la demo con un servidor local (ver LEEME).'
          : 'No pudimos generar la pieza en este navegador. Intenta de nuevo o usa otro navegador.',
      );
    } finally {
      setBusy(false);
    }
  };

  const shareUrl = siteUrl('#tribunal', encodeCombo(combo, verdict));
  const shareIt = async () => {
    const file = poster ? new File([poster.blob], 'combinacion-cola-pola.png', { type: 'image/png' }) : null;
    const data: ShareData = { title: 'El Tribunal del Sabor', text: `${comboNickname(combo)} · demo conceptual`, url: shareUrl };
    try {
      if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ ...data, files: [file] });
      else if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(shareUrl);
        setMsg('Enlace copiado. Ábrelo en otro dispositivo para ver esta combinación.');
      }
    } catch {
      /* compartir cancelado */
    }
  };

  const reset = () => {
    setCombo({ base: 'pizza', ingredients: [] });
    setVerdict(null);
    setPoster(null);
    setStep(0);
    if (window.location.search) window.history.replaceState(null, '', `${window.location.pathname}#tribunal`);
  };

  const demo = demoResults(combo);
  const local = tallies[comboKey(combo)] ?? { perfecta: 0, impresentable: 0 };
  const canNext = step === 0 || (step === 1 && combo.ingredients.length > 0) || (step === 2 && !!verdict);

  return (
    <section id="tribunal" ref={root} className="court scene" aria-labelledby="court-title" data-chapter="tribunal">
      <div className="court__head">
        <h2 id="court-title" className="court__title">
          <span>El Tribunal</span>
          <span className="hl">del Sabor</span>
        </h2>
        <p className="lede">Ahora el juez eres tú. Arma tu combinación, emite tu veredicto y llévate la pieza.</p>
      </div>

      <ol className="court__steps" aria-label="Pasos del tribunal">
        {STEPS.map((s, i) => (
          <li key={s}>
            <button
              type="button"
              aria-current={i === step ? 'step' : undefined}
              disabled={(i === 2 && !combo.ingredients.length) || (i === 3 && !verdict)}
              onClick={() => setStep(i as Step)}
            >
              <span className="court__stepn">{i < step ? <IconCheck /> : i + 1}</span>
              {s}
            </button>
          </li>
        ))}
      </ol>

      <div className="court__grid">
        {/* Composición animada, siempre visible */}
        <div className="court__plate" ref={plate} aria-live="polite">
          <p className="court__nick">{comboNickname(combo)}</p>
          <p className="court__combo">{comboTitle(combo)}</p>
          <div className="court__dish">
            <span className="court__ring" aria-hidden="true" />
            <Cut key={combo.base} id={`base-${combo.base}`} alt={base.label} className="court__base" sizes="(max-width: 800px) 70vw, 34vw" />
            {combo.ingredients.map((id, i) => (
              <Cut
                key={id}
                id={`ing-${id}`}
                alt={INGREDIENTS[id].label}
                className="court__ing"
                sizes="(max-width: 800px) 30vw, 14vw"
                style={{ left: SLOT_POS[i].x, top: SLOT_POS[i].y, rotate: `${SLOT_POS[i].r}deg` } as React.CSSProperties}
                data-ing={id}
              />
            ))}
            {verdict && <Stamp verdict={verdict} className="court__stamp" size="clamp(7rem, 14vw, 11rem)" />}
          </div>
        </div>

        <div className="court__panel">
          {step === 0 && (
            <div className="court__pane">
              <h3 className="court__q">¿Con qué empezamos?</h3>
              <div className="court__bases" role="radiogroup" aria-label="Base de la combinación">
                {BASES.map((b) => (
                  <button key={b.id} type="button" role="radio" aria-checked={b.id === combo.base} className="court__opt" onClick={() => chooseBase(b.id)}>
                    <Cut id={`base-${b.id}`} alt="" sizes="96px" />
                    <span>{b.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="court__pane">
              <h3 className="court__q">
                ¿Qué {base.article === 'Las' ? 'les pones a tus' : 'le pones a tu'} {base.label.toLowerCase()}?
              </h3>
              <p className="court__hint">Hasta {MAX_INGREDIENTS} acompañamientos. Entre más rara, más debate.</p>
              <div className="court__ings" role="group" aria-label="Acompañamientos">
                {base.options.map((id) => (
                  <button key={id} type="button" aria-pressed={combo.ingredients.includes(id)} className="court__opt court__opt--ing" onClick={() => toggleIng(id)}>
                    <Cut id={`ing-${id}`} alt="" sizes="80px" />
                    <span>{INGREDIENTS[id].label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="court__pane">
              <h3 className="court__q">¿Cuál es tu veredicto?</h3>
              <p className="court__hint">Sé honesto: aquí nadie te juzga… bueno, tú juzgas.</p>
              <div className="court__verdicts">
                <button type="button" className="court__vbtn" aria-pressed={verdict === 'perfecta'} onClick={() => judge('perfecta')}>
                  <Stamp verdict="perfecta" size="9rem" label={false} />
                  <span>Combinación perfecta</span>
                </button>
                <button type="button" className="court__vbtn" aria-pressed={verdict === 'impresentable'} onClick={() => judge('impresentable')}>
                  <Stamp verdict="impresentable" size="9rem" label={false} />
                  <span>Completamente impresentable</span>
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="court__pane court__results">
              <div className="court__demo">
                <p className="court__demo-badge">
                  <IconInfo /> Datos de demostración · simulados, no son opiniones reales
                </p>
                <div className="bar bar--p">
                  <span className="bar__label">Perfecta</span>
                  <span className="bar__track"><span className="bar__fill" style={{ width: `${demo.perfecta}%` }} /></span>
                  <span className="bar__n">{demo.perfecta}%</span>
                </div>
                <div className="bar bar--i">
                  <span className="bar__label">Impresentable</span>
                  <span className="bar__track"><span className="bar__fill" style={{ width: `${demo.impresentable}%` }} /></span>
                  <span className="bar__n">{demo.impresentable}%</span>
                </div>
                <p className="court__polemic">
                  Nivel de polémica simulado: <b>{demo.polemica}/100</b>
                </p>
                <p className="court__local">
                  Votos reales en este navegador para esta combinación: <b>{local.perfecta}</b> perfecta · <b>{local.impresentable}</b> impresentable.
                </p>
              </div>

              <div className="court__make">
                <div className="court__make-actions">
                  <button type="button" className="btn btn--primary btn--sm" disabled={busy} onClick={() => makePoster('post')}>
                    {busy ? 'Generando…' : 'Crear pieza 4:5'}
                  </button>
                  <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => makePoster('story')}>
                    Crear historia 9:16
                  </button>
                </div>
                {poster && (
                  <figure className={`court__poster is-${poster.format}`}>
                    <img src={poster.url} alt={`Pieza generada: ${comboNickname(combo)}`} />
                    <figcaption className="court__make-actions">
                      <a className="btn btn--primary btn--sm" href={poster.url} download={`tribunal-${combo.base}-${poster.format}.png`}>
                        <IconDownload /> Descargar
                      </a>
                      <button type="button" className="btn btn--ghost btn--sm" onClick={shareIt}>
                        <IconShare /> Compartir
                      </button>
                    </figcaption>
                  </figure>
                )}
              </div>

              <div className="court__share">
                <QRCode value={shareUrl} label="Abre esta combinación en otro dispositivo" size={150} />
                <p className="court__hint">El QR lleva la combinación en el enlace. No hay sincronización en vivo entre dispositivos en esta demo.</p>
              </div>
            </div>
          )}

          <p className="court__msg" role="status" aria-live="polite">
            {msg}
          </p>

          <div className="court__nav">
            <button type="button" className="btn btn--ghost btn--sm" disabled={step === 0} onClick={() => setStep((step - 1) as Step)}>
              <IconArrowLeft /> Atrás
            </button>
            {step < 3 ? (
              <button type="button" className="btn btn--primary btn--sm" disabled={!canNext} onClick={() => setStep((step + 1) as Step)}>
                {step === 2 ? 'Ver resultados' : 'Siguiente'} <IconArrowRight />
              </button>
            ) : (
              <button type="button" className="btn btn--ghost btn--sm" onClick={reset}>
                <IconReset /> Nueva combinación
              </button>
            )}
          </div>
        </div>
      </div>

      <QuickJudge />
    </section>
  );
}

/** Polémicas rápidas: veredicto en un toque. */
function QuickJudge() {
  const tallies = useTallies();
  return (
    <div className="quick">
      <h3 className="quick__title">Polémicas rápidas</h3>
      <ul className="quick__list">
        {POLEMICAS.map((p) => {
          const t = tallies[p.id] ?? { perfecta: 0, impresentable: 0 };
          const d = demoResults(p.combo);
          return (
            <li key={p.id} className="quick__item">
              <div className="quick__dish" aria-hidden="true">
                <Cut id={`base-${p.combo.base}`} alt="" sizes="120px" />
                <Cut id={`ing-${p.combo.ingredients[0]}`} alt="" sizes="70px" className="quick__ing" />
              </div>
              <p className="quick__q">{p.question}</p>
              <div className="quick__btns">
                <button type="button" className="btn btn--sm btn--primary" onClick={() => { votes().vote(p.id, 'perfecta'); play('stamp'); }}>
                  Perfecta <span className="quick__n">{t.perfecta}</span>
                </button>
                <button type="button" className="btn btn--sm btn--red" onClick={() => { votes().vote(p.id, 'impresentable'); play('stamp'); }}>
                  Impresentable <span className="quick__n">{t.impresentable}</span>
                </button>
              </div>
              <p className="quick__demo">Demo simulada: {d.perfecta}% perfecta</p>
            </li>
          );
        })}
      </ul>
      <p className="disclaimer">
        <IconInfo /> Los contadores son votos guardados en este navegador. Los porcentajes son datos de demostración simulados.
      </p>
    </div>
  );
}
