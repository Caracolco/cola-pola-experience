import { useState } from 'react';
import { POLEMICAS } from '../data/tribunal';
import { votes } from '../lib/votes';
import { QRCode, siteUrl } from './QRCode';
import { useTallies } from './useTallies';
import { IconInfo } from './Icons';

export function RoomVote() {
  const [poll, setPoll] = useState(POLEMICAS[0].id);
  const tallies = useTallies();
  const t = tallies[poll] ?? { perfecta: 0, impresentable: 0 };
  const total = t.perfecta + t.impresentable;
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);
  const transport = votes();
  const isFile = window.location.protocol === 'file:';
  const isLocalHost = /^(localhost|127\.|192\.168\.|10\.)/.test(window.location.hostname);

  return (
    <div className="roomvote">
      <div className="roomvote__polls" role="radiogroup" aria-label="Polémica en votación">
        {POLEMICAS.map((p) => (
          <button key={p.id} type="button" role="radio" aria-checked={p.id === poll} onClick={() => setPoll(p.id)}>
            {p.question}
          </button>
        ))}
      </div>
      <div className="roomvote__body">
        <div className="roomvote__bars" aria-live="polite">
          <p className="roomvote__q">{POLEMICAS.find((p) => p.id === poll)?.question}</p>
          <div className="bar bar--p">
            <span className="bar__label">Combinación perfecta</span>
            <span className="bar__track"><span className="bar__fill" style={{ width: `${pct(t.perfecta)}%` }} /></span>
            <span className="bar__n">{t.perfecta}</span>
          </div>
          <div className="bar bar--i">
            <span className="bar__label">Completamente impresentable</span>
            <span className="bar__track"><span className="bar__fill" style={{ width: `${pct(t.impresentable)}%` }} /></span>
            <span className="bar__n">{t.impresentable}</span>
          </div>
          <div className="roomvote__local">
            <button type="button" className="btn btn--sm btn--primary" onClick={() => votes().vote(poll, 'perfecta')}>+1 Perfecta</button>
            <button type="button" className="btn btn--sm btn--red" onClick={() => votes().vote(poll, 'impresentable')}>+1 Impresentable</button>
          </div>
          <p className={`roomvote__mode is-${transport.mode}`}>
            <IconInfo /> {transport.label}.{' '}
            {transport.mode === 'local'
              ? 'Los votos hechos desde otros celulares quedan en esos celulares: la sincronización entre dispositivos requiere activar el backend (no activado).'
              : `Estado: ${transport.status()}.`}
          </p>
        </div>
        <div className="roomvote__qrs">
          <QRCode value={siteUrl('#votar', `poll=${poll}`)} label="Votar desde el celular" size={176} />
          <QRCode value={siteUrl('')} label="Abrir la experiencia" size={176} />
          {isFile && <p className="roomvote__warn">Demo abierta como archivo: estos QR no abren en otros dispositivos.</p>}
          {isLocalHost && <p className="roomvote__warn">Estás en un entorno local: el QR solo funciona en la misma red.</p>}
        </div>
      </div>
    </div>
  );
}
