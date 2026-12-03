import { useCallback, useEffect, useRef, useState } from 'react';
import { CHAPTERS } from '../data/content';
import { allBeats, currentBeatIndex, goToChapter, scrollToY } from '../lib/beats';
import { clearExperience } from '../lib/storage';
import { getUI, setUI, useUI } from '../lib/ui';
import { IconArrowLeft, IconArrowRight, IconExpand, IconPlay, IconQr, IconReset, IconClose, IconVote } from './Icons';
import { RoomVote } from './RoomVote';

function fmt(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/**
 * Modo presentación comercial: navegación por capítulos y "beats" con teclado o clicker
 * (flechas, AvPág/RePág, espacio), pantalla completa, video, demo, QR y reinicio.
 */
export function PresenterHUD() {
  const presenting = useUI((s) => s.presenting);
  const qr = useUI((s) => s.qr);
  const [chapter, setChapter] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [idle, setIdle] = useState(false);
  const start = useRef(0);
  const idleT = useRef<number>(0);

  // clase global para escalar la tipografía en TV/proyector
  useEffect(() => {
    document.documentElement.classList.toggle('is-presenting', presenting);
    if (presenting) {
      start.current = Date.now();
      setElapsed(0);
    }
    if (!presenting && document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
  }, [presenting]);

  useEffect(() => {
    if (!presenting) return;
    const t = window.setInterval(() => setElapsed(Date.now() - start.current), 1000);
    return () => window.clearInterval(t);
  }, [presenting]);

  // capítulo activo
  useEffect(() => {
    if (!presenting) return;
    const on = () => {
      const beats = allBeats();
      const i = currentBeatIndex(beats);
      const id = beats[i]?.chapter;
      setChapter(Math.max(0, CHAPTERS.findIndex((c) => c.id === id)));
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [presenting]);

  const wake = useCallback(() => {
    setIdle(false);
    window.clearTimeout(idleT.current);
    idleT.current = window.setTimeout(() => setIdle(true), 3200);
  }, []);

  const step = useCallback((dir: 1 | -1) => {
    const beats = allBeats();
    const y = window.scrollY;
    // el destino se recalcula al terminar el desplazamiento por si el layout cambió en el camino
    const again = (t: { chapter: string; index: number }) => () => allBeats().find((b) => b.chapter === t.chapter && b.index === t.index)?.top;
    if (dir > 0) {
      const next = beats.find((b) => b.top > y + 8);
      if (next) scrollToY(next.top, again(next));
    } else {
      const prev = [...beats].reverse().find((b) => b.top < y - 8);
      if (prev) scrollToY(prev.top, again(prev));
      else scrollToY(0, () => 0);
    }
  }, []);

  const fullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    else document.documentElement.requestFullscreen?.().catch(() => undefined);
  }, []);

  const reset = useCallback(() => {
    if (!window.confirm('¿Reiniciar la experiencia? Se borran los votos y combinaciones de esta demo en este navegador.')) return;
    clearExperience();
    window.scrollTo({ top: 0 });
    window.location.replace(`${window.location.pathname}?modo=presentacion`);
  }, []);

  useEffect(() => {
    if (!presenting) return;
    wake();
    const onKey = (e: KeyboardEvent) => {
      const ui = getUI();
      if (ui.video || ui.menu) return; // los diálogos manejan su propio teclado
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.key;
      wake();
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(k)) {
        e.preventDefault();
        step(1);
      } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k)) {
        e.preventDefault();
        step(-1);
      } else if (k === 'Home') {
        e.preventDefault();
        // con destino de reasentamiento: si un refresh de ScrollTrigger corta el desplazamiento suave, se completa
        scrollToY(0, () => 0);
      } else if (k === 'End') {
        e.preventDefault();
        goToChapter('cierre');
      } else if (/^[1-9]$/.test(k)) {
        goToChapter(CHAPTERS[Number(k) - 1].id);
      } else if (k === 'v' || k === 'V') {
        setUI({ video: true });
      } else if (k === 't' || k === 'T') {
        goToChapter('tribunal');
      } else if (k === 'q' || k === 'Q') {
        setUI({ qr: !getUI().qr });
      } else if (k === 'f' || k === 'F') {
        fullscreen();
      } else if (k === 'r' || k === 'R') {
        reset();
      } else if (k === 'Escape' && !document.fullscreenElement) {
        if (getUI().qr) setUI({ qr: false });
        else setUI({ presenting: false });
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousemove', wake, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousemove', wake);
    };
  }, [presenting, step, fullscreen, reset, wake]);

  if (!presenting) return null;

  return (
    <>
      <div className={`hud ${idle && !qr ? 'is-idle' : ''}`} role="toolbar" aria-label="Controles del modo presentación">
        <div className="hud__row">
          <button type="button" className="icon-btn" onClick={() => step(-1)} aria-label="Anterior">
            <IconArrowLeft />
          </button>
          <ol className="hud__chapters" aria-label="Capítulos">
            {CHAPTERS.map((c, i) => (
              <li key={c.id}>
                <button type="button" aria-current={i === chapter ? 'step' : undefined} onClick={() => goToChapter(c.id)} title={c.label}>
                  <span className="hud__n">{i + 1}</span>
                  <span className="hud__label">{c.short}</span>
                </button>
              </li>
            ))}
          </ol>
          <button type="button" className="icon-btn" onClick={() => step(1)} aria-label="Siguiente">
            <IconArrowRight />
          </button>
        </div>
        <div className="hud__row hud__tools">
          <span className="hud__timer" aria-label="Tiempo de presentación">
            {fmt(elapsed)}
          </span>
          <button type="button" className="btn btn--sm btn--primary" onClick={() => setUI({ video: true })}>
            <IconPlay /> Video
          </button>
          <button type="button" className="btn btn--sm btn--ghost" onClick={() => goToChapter('tribunal')}>
            Tribunal
          </button>
          <button type="button" className="btn btn--sm btn--ghost" onClick={() => setUI({ qr: !qr })} aria-pressed={qr}>
            <IconQr /> QR y votación
          </button>
          <button type="button" className="icon-btn" onClick={fullscreen} aria-label="Pantalla completa">
            <IconExpand />
          </button>
          <button type="button" className="icon-btn" onClick={reset} aria-label="Reiniciar experiencia">
            <IconReset />
          </button>
          <button type="button" className="icon-btn" onClick={() => setUI({ presenting: false })} aria-label="Salir del modo presentación">
            <IconClose />
          </button>
        </div>
      </div>
      {qr && (
        <div className="room" role="dialog" aria-modal="false" aria-labelledby="room-title">
          <div className="room__head">
            <h2 id="room-title">
              <IconVote /> Votación en sala
            </h2>
            <button type="button" className="icon-btn" aria-label="Cerrar votación" onClick={() => setUI({ qr: false })}>
              <IconClose />
            </button>
          </div>
          <RoomVote />
        </div>
      )}
    </>
  );
}
