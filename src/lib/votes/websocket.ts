import type { Verdict } from '../../data/tribunal';
import type { Tallies, VoteTransport } from './types';

/**
 * Transporte en tiempo real (opcional) contra el Worker de Cloudflare en backend/votes-worker.
 * Solo se activa si en el build existe VITE_VOTES_WS_URL (p. ej. wss://votos.ejemplo.workers.dev/room/demo).
 * Sin esa variable la app usa el modo local y lo declara en pantalla.
 */
export function createWebSocketTransport(url: string): VoteTransport {
  let tallies: Tallies = {};
  let ws: WebSocket | null = null;
  let state: 'connected' | 'connecting' | 'offline' = 'connecting';
  const subs = new Set<(t: Tallies) => void>();
  const queue: string[] = [];
  const emit = () => subs.forEach((s) => s({ ...tallies }));
  let retry = 0;

  const connect = () => {
    state = 'connecting';
    try {
      ws = new WebSocket(url);
    } catch {
      state = 'offline';
      return;
    }
    ws.addEventListener('open', () => {
      state = 'connected';
      retry = 0;
      while (queue.length) ws?.send(queue.shift()!);
      emit();
    });
    ws.addEventListener('message', (e) => {
      try {
        const msg = JSON.parse(String(e.data));
        if (msg.type === 'tallies') {
          tallies = msg.tallies as Tallies;
          emit();
        }
      } catch {
        /* mensaje inválido: se ignora */
      }
    });
    ws.addEventListener('close', () => {
      state = 'offline';
      emit();
      retry = Math.min(retry + 1, 6);
      window.setTimeout(connect, 500 * 2 ** retry);
    });
  };
  connect();

  const send = (obj: unknown) => {
    const s = JSON.stringify(obj);
    if (ws && ws.readyState === WebSocket.OPEN) ws.send(s);
    else queue.push(s);
  };

  return {
    mode: 'realtime',
    label: 'Tiempo real: votos sincronizados entre dispositivos',
    async vote(pollId: string, v: Verdict) {
      send({ type: 'vote', pollId, verdict: v });
    },
    snapshot: () => ({ ...tallies }),
    subscribe(cb) {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    async reset() {
      send({ type: 'reset' });
    },
    status: () => state,
  };
}
