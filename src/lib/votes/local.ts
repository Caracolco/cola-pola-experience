import type { Verdict } from '../../data/tribunal';
import { load, save } from '../storage';
import type { Tallies, VoteTransport } from './types';

const KEY = 'cp:votes:v1';

/** Votos guardados en localStorage y difundidos entre pestañas con BroadcastChannel. */
export function createLocalTransport(): VoteTransport {
  let tallies: Tallies = load<Tallies>(KEY, {});
  const subs = new Set<(t: Tallies) => void>();
  const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('cp-votes') : null;
  const emit = () => subs.forEach((s) => s({ ...tallies }));

  bc?.addEventListener('message', (e: MessageEvent) => {
    if (e.data?.type === 'tallies') {
      tallies = e.data.tallies as Tallies;
      emit();
    }
  });
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      tallies = load<Tallies>(KEY, {});
      emit();
    }
  });

  const commit = () => {
    save(KEY, tallies);
    bc?.postMessage({ type: 'tallies', tallies });
    emit();
  };

  return {
    mode: 'local',
    label: 'Modo local: votos de este navegador y sus pestañas',
    async vote(pollId: string, v: Verdict) {
      const t = tallies[pollId] ?? { perfecta: 0, impresentable: 0 };
      tallies = { ...tallies, [pollId]: { ...t, [v]: t[v] + 1 } };
      commit();
    },
    snapshot: () => ({ ...tallies }),
    subscribe(cb) {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    async reset() {
      tallies = {};
      commit();
    },
    status: () => 'connected',
  };
}
