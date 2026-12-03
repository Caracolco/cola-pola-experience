import type { ReactNode } from 'react';

/** Marco de celular genérico (sin marca de plataforma real) para mockups conceptuales. */
export function Phone({ children, className = '', label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <figure className={`phone ${className}`} aria-label={label}>
      <div className="phone__body">
        <div className="phone__notch" aria-hidden="true" />
        <div className="phone__screen">{children}</div>
      </div>
    </figure>
  );
}
