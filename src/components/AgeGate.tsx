import { useEffect, useRef, useState } from 'react';
import { load, save } from '../lib/storage';
import { Cut } from './Picture';

const KEY = 'cp:age';
const TTL = 1000 * 60 * 60 * 24 * 30; // 30 días

export function hasAgeConsent(): boolean {
  const v = load<{ ok: boolean; at: number } | null>(KEY, null);
  return !!v && v.ok && Date.now() - v.at < TTL;
}

export function ageFrom(day: number, month: number, year: number, now = new Date()): number | null {
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) return null;
  if (d > now || year < 1900) return null;
  let age = now.getFullYear() - year;
  const m = now.getMonth() - (month - 1);
  if (m < 0 || (m === 0 && now.getDate() < day)) age--;
  return age;
}

/**
 * Control de mayoría de edad para la DEMO. Es una verificación declarativa en el navegador:
 * no constituye verificación de identidad (ver docs/LIMITACIONES.md).
 */
export function AgeGate({ onPass }: { onPass: () => void }) {
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [error, setError] = useState('');
  const [blocked, setBlocked] = useState(false);
  const first = useRef<HTMLInputElement>(null);

  useEffect(() => {
    first.current?.focus();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const age = ageFrom(Number(day), Number(month), Number(year));
    if (age === null) {
      setError('Revisa la fecha: escribe día, mes y año válidos (por ejemplo 07 / 08 / 1990).');
      return;
    }
    if (age < 18) {
      setBlocked(true);
      return;
    }
    save(KEY, { ok: true, at: Date.now() });
    onPass();
  };

  const digits = (v: string, n: number) => v.replace(/\D/g, '').slice(0, n);

  return (
    <div className="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title" aria-describedby="gate-desc">
      <div className="gate__band band" aria-hidden="true" />
      <div className="gate__inner">
        <Cut id="logo-colapola" alt="Cola & Pola" className="gate__logo" sizes="180px" eager />
        {blocked ? (
          <div className="gate__blocked" role="alert">
            <h1 id="gate-title" className="gate__title">Este contenido es solo para mayores de 18 años.</h1>
            <p id="gate-desc" className="copy">
              Cola &amp; Pola es una bebida alcohólica. Gracias por tu honestidad.
            </p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="gate__form">
            <h1 id="gate-title" className="gate__title">¿Cuál es tu fecha de nacimiento?</h1>
            <p id="gate-desc" className="copy">
              Esta experiencia presenta una bebida alcohólica y está dirigida exclusivamente a mayores de 18 años.
            </p>
            <fieldset className="gate__fields">
              <legend className="sr-only">Fecha de nacimiento</legend>
              <label>
                <span>Día</span>
                <input ref={first} inputMode="numeric" autoComplete="bday-day" placeholder="DD" value={day} onChange={(e) => setDay(digits(e.target.value, 2))} aria-invalid={!!error} />
              </label>
              <label>
                <span>Mes</span>
                <input inputMode="numeric" autoComplete="bday-month" placeholder="MM" value={month} onChange={(e) => setMonth(digits(e.target.value, 2))} aria-invalid={!!error} />
              </label>
              <label className="gate__year">
                <span>Año</span>
                <input inputMode="numeric" autoComplete="bday-year" placeholder="AAAA" value={year} onChange={(e) => setYear(digits(e.target.value, 4))} aria-invalid={!!error} />
              </label>
            </fieldset>
            <p className="gate__error" role="status" aria-live="polite">
              {error}
            </p>
            <button type="submit" className="btn btn--primary" disabled={!day || !month || year.length < 4}>
              Entrar a la experiencia
            </button>
          </form>
        )}
        <p className="gate__fine">
          Propuesta comercial confidencial de PRISA Media Colombia para Cola &amp; Pola. Uso exclusivo del destinatario.
          <br />
          El exceso de alcohol es perjudicial para la salud. Ley 30 de 1986. Prohíbase el expendio de bebidas embriagantes a menores de edad. Ley 124 de 1994.
        </p>
      </div>
      <div className="gate__band gate__band--bottom band" aria-hidden="true" />
    </div>
  );
}
