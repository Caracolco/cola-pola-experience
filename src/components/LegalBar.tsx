import { useLayoutEffect, useRef } from 'react';
import { LEGAL_LINES } from '../data/content';

/**
 * Leyendas legales siempre visibles. Su altura real (cambia con el ancho, el zoom y el área segura)
 * se publica en --legal-h para que ninguna escena quede tapada por la barra.
 */
export function LegalBar() {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const root = document.documentElement;
    const apply = () => root.style.setProperty('--legal-h', `${Math.ceil(el.getBoundingClientRect().height)}px`);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty('--legal-h');
    };
  }, []);
  return (
    <aside ref={ref} className="legal-bar band" aria-label="Advertencias legales">
      {LEGAL_LINES.map((l) => (
        <span key={l}>{l}</span>
      ))}
    </aside>
  );
}
