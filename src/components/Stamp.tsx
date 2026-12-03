import { forwardRef, useId } from 'react';
import type { Verdict } from '../data/tribunal';

/**
 * Sello de veredicto oficial del concepto. Tinta con el grano real de la marca (máscara),
 * texto en círculo y centro con el veredicto. Fondo sólido para garantizar contraste.
 */
export const Stamp = forwardRef<HTMLDivElement, { verdict: Verdict; className?: string; size?: string; label?: boolean }>(
  function Stamp({ verdict, className = '', size, label = true }, ref) {
    const id = useId().replace(/:/g, '');
    const perfect = verdict === 'perfecta';
    const ring = perfect ? 'COMBINACIÓN · PERFECTA · A NUESTRA MANERA · ' : 'COMPLETAMENTE · IMPRESENTABLE · SIN DISCUSIÓN · ';
    return (
      <div
        ref={ref}
        className={`stamp stamp--${verdict} ${className}`}
        style={size ? ({ '--stamp': size } as React.CSSProperties) : undefined}
        role={label ? 'img' : undefined}
        aria-label={label ? (perfect ? 'Sello: Combinación perfecta' : 'Sello: Completamente impresentable') : undefined}
        aria-hidden={label ? undefined : true}
      >
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <defs>
            <path id={`c-${id}`} d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
          </defs>
          <circle cx="100" cy="100" r="96" className="stamp__disc" />
          <circle cx="100" cy="100" r="88" className="stamp__line" />
          <circle cx="100" cy="100" r="58" className="stamp__line" />
          <text className="stamp__ring">
            <textPath href={`#c-${id}`} textLength="462" lengthAdjust="spacingAndGlyphs">
              {ring}
            </textPath>
          </text>
          {perfect ? (
            <>
              <text x="100" y="92" className="stamp__small">COMBINACIÓN</text>
              <text x="100" y="124" className="stamp__big">PERFECTA</text>
            </>
          ) : (
            <>
              <text x="100" y="92" className="stamp__small">COMPLETAMENTE</text>
              <text x="100" y="122" className="stamp__big stamp__big--long">IMPRESENTABLE</text>
            </>
          )}
        </svg>
      </div>
    );
  },
);
