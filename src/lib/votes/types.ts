import type { Verdict } from '../../data/tribunal';

export interface Tally {
  perfecta: number;
  impresentable: number;
}
export type Tallies = Record<string, Tally>;

/**
 * Transporte de votos. La implementación por defecto es LOCAL (este navegador y sus pestañas).
 * La sincronización entre dispositivos solo existe si se configura un backend autorizado
 * (ver docs/VOTACION_TIEMPO_REAL.md). La interfaz informa con `mode` cuál está activo para
 * que la UI nunca simule una sincronización que no existe.
 */
export interface VoteTransport {
  mode: 'local' | 'realtime';
  label: string;
  vote(pollId: string, v: Verdict): Promise<void>;
  snapshot(): Tallies;
  subscribe(cb: (t: Tallies) => void): () => void;
  reset(): Promise<void>;
  status(): 'connected' | 'connecting' | 'offline';
}
