import { useEffect, useRef, useState } from 'react';
import { media } from '../lib/assets';
import { setUI, useUI } from '../lib/ui';
import { IconClose } from './Icons';

/** Reproductor del video de 45 s. Solo se carga y suena tras la acción del visitante. */
export function VideoDialog() {
  const open = useUI((s) => s.video);
  const ref = useRef<HTMLDialogElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [vertical, setVertical] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setError(false);
      setVertical(window.matchMedia('(orientation: portrait) and (max-width: 820px)').matches);
      d.showModal();
      requestAnimationFrame(() => {
        vid.current?.play().catch(() => undefined);
      });
    }
    if (!open && d.open) {
      vid.current?.pause();
      d.close();
    }
  }, [open]);

  const name = vertical ? 'colapola-45s-9x16' : 'colapola-45s-16x9';

  return (
    <dialog ref={ref} className={`videodlg ${vertical ? 'is-vertical' : ''}`} aria-label="Video de la propuesta, 45 segundos" onClose={() => setUI({ video: false })}>
      <button type="button" className="icon-btn videodlg__close" aria-label="Cerrar video" onClick={() => setUI({ video: false })}>
        <IconClose />
      </button>
      {open && !error && (
        <video
          key={name}
          ref={vid}
          className="videodlg__video"
          controls
          playsInline
          preload="metadata"
          poster={media(`${name}-poster.jpg`)}
          onError={() => setError(true)}
        >
          <source src={media(`${name}.mp4`)} type="video/mp4" onError={() => setError(true)} />
          <track kind="subtitles" srcLang="es" label="Español" src={media('colapola-45s.es.vtt')} default />
        </video>
      )}
      {error && (
        <div className="videodlg__error" role="alert">
          <p>No pudimos cargar el video. Revisa tu conexión o descárgalo desde el repositorio del proyecto.</p>
          <a className="btn btn--primary btn--sm" href={media(`${name}.mp4`)} download>
            Descargar MP4
          </a>
        </div>
      )}
      <p className="videodlg__note">Pieza conceptual de la propuesta · Locución sintética temporal · Contenido para mayores de 18 años</p>
    </dialog>
  );
}
