import { useEffect, useState } from 'react';
import { setUI, useUI } from '../lib/ui';
import { onSoundChange, setSound, soundEnabled } from '../lib/sound';
import { Cut } from './Picture';
import { IconMenu, IconPresent, IconSoundOff, IconSoundOn } from './Icons';

export function TopBar() {
  const presenting = useUI((s) => s.presenting);
  const [sound, setS] = useState(soundEnabled());
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const off = onSoundChange(setS);
    return () => {
      off();
    };
  }, []);
  useEffect(() => {
    const on = () => setCompact(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <header className={`topbar ${compact ? 'is-compact' : ''} ${presenting ? 'is-presenting' : ''}`}>
      <a href="#inicio" className="topbar__brand" aria-label="Cola & Pola por PRISA Media, ir al inicio">
        <Cut id="logo-colapola" alt="" className="topbar__logo" sizes="96px" eager />
        <span className="topbar__x" aria-hidden="true">×</span>
        <Cut id="logo-prisa-blanco" alt="" className="topbar__prisa" sizes="140px" eager />
      </a>
      <nav className="topbar__actions" aria-label="Herramientas">
        <button
          type="button"
          className="icon-btn"
          aria-pressed={sound}
          aria-label={sound ? 'Desactivar efectos de sonido' : 'Activar efectos de sonido'}
          title="Efectos de sonido"
          onClick={() => setSound(!sound)}
        >
          {sound ? <IconSoundOn /> : <IconSoundOff />}
        </button>
        <button type="button" className="btn btn--ghost btn--sm topbar__present" onClick={() => setUI({ presenting: !presenting })} aria-pressed={presenting}>
          <IconPresent />
          <span>{presenting ? 'Salir de presentación' : 'Modo presentación'}</span>
        </button>
        <button type="button" className="icon-btn" aria-label="Abrir capítulos" aria-haspopup="dialog" onClick={() => setUI({ menu: true })}>
          <IconMenu />
        </button>
      </nav>
    </header>
  );
}
