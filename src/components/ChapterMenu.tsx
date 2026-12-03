import { useEffect, useRef } from 'react';
import { CHAPTERS } from '../data/content';
import { goToChapter } from '../lib/beats';
import { setUI, useUI } from '../lib/ui';
import { IconClose } from './Icons';

export function ChapterMenu() {
  const open = useUI((s) => s.menu);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog ref={ref} className="chapters" aria-labelledby="chapters-title" onClose={() => setUI({ menu: false })}>
      <div className="chapters__head">
        <h2 id="chapters-title">Capítulos</h2>
        <button type="button" className="icon-btn" aria-label="Cerrar capítulos" onClick={() => setUI({ menu: false })}>
          <IconClose />
        </button>
      </div>
      <ol className="chapters__list">
        {CHAPTERS.map((c, i) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => {
                setUI({ menu: false });
                requestAnimationFrame(() => goToChapter(c.id));
              }}
            >
              <span className="chapters__n">{i + 1}</span>
              <span className="chapters__label">{c.label}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="chapters__hint">
        Atajos en modo presentación: ← → para avanzar, números 1–9 para saltar, V video, T tribunal, Q código QR, F pantalla completa.
      </p>
    </dialog>
  );
}
