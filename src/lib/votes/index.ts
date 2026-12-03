import { createLocalTransport } from './local';
import { createWebSocketTransport } from './websocket';
import type { VoteTransport } from './types';

let transport: VoteTransport | null = null;

export function votes(): VoteTransport {
  if (!transport) {
    const url = import.meta.env.VITE_VOTES_WS_URL as string | undefined;
    transport = url ? createWebSocketTransport(url) : createLocalTransport();
  }
  return transport;
}

export type { Tallies, Tally, VoteTransport } from './types';
