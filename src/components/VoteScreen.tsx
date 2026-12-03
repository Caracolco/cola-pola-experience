import { useState } from 'react';
import { POLEMICAS, type Verdict } from '../data/tribunal';
import { votes } from '../lib/votes';
import { play } from '../lib/sound';
import { Cut } from './Picture';
import { Stamp } from './Stamp';

/** Pantalla de votación para celular (#votar). */
export function VoteScreen() {
  const params = new URLSearchParams(window.location.search);
  const initial = POLEMICAS.find((p) => p.id === params.get('poll')) ?? POLEMICAS[0];
  const [poll, setPoll] = useState(initial);
  const [voted, setVoted] = useState<Verdict | null>(null);
  const transport = votes();

  const cast = async (v: Verdict) => {
    await transport.vote(poll.id, v);
    setVoted(v);
    play('stamp');
  };

  return (
    <main className="votescreen" id="contenido">
      <header className="votescreen__head">
        <Cut id="logo-colapola" alt="Cola & Pola" className="votescreen__logo" sizes="120px" eager />
        <p className="disclaimer">Demo de votación · propuesta conceptual</p>
      </header>
      <h1 className="votescreen__q">{poll.question}</h1>
      <div className="votescreen__dish">
        <Cut id={`base-${poll.combo.base}`} alt="" sizes="60vw" eager />
        {poll.combo.ingredients.map((i) => (
          <Cut key={i} id={`ing-${i}`} alt="" sizes="30vw" className="votescreen__ing" eager />
        ))}
      </div>
      {voted ? (
        <div className="votescreen__done" role="status">
          <Stamp verdict={voted} size="11rem" />
          <p>
            {transport.mode === 'local'
              ? 'Tu voto quedó guardado en este dispositivo (demo local). Con el backend activado se vería en la pantalla de la sala.'
              : 'Tu voto se envió a la pantalla de la sala.'}
          </p>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => {
              const i = POLEMICAS.indexOf(poll);
              setPoll(POLEMICAS[(i + 1) % POLEMICAS.length]);
              setVoted(null);
            }}
          >
            Siguiente polémica
          </button>
        </div>
      ) : (
        <div className="votescreen__actions">
          <button type="button" className="btn btn--primary" onClick={() => cast('perfecta')}>Combinación perfecta</button>
          <button type="button" className="btn btn--red" onClick={() => cast('impresentable')}>Completamente impresentable</button>
        </div>
      )}
      <a className="votescreen__back" href="./">Ver la experiencia completa</a>
    </main>
  );
}
