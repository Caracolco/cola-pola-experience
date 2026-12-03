/**
 * REFERENCIA — NO DESPLEGADO. Votación en tiempo real multi-dispositivo para el modo presentación.
 * Cloudflare Worker + Durable Object (una "sala" por presentación) con WebSocket.
 * Requiere aprobación expresa antes de crear la cuenta/servicio (ver docs/VOTACION_TIEMPO_REAL.md).
 *
 * Protocolo (JSON por WebSocket, ruta /room/:roomId):
 *   cliente → {type:'vote', poll:string, verdict:'perfecta'|'impresentable'}
 *   cliente → {type:'reset', key:string}            (solo presentador, clave de sala)
 *   servidor → {type:'tallies', tallies:{[poll]:{perfecta:number, impresentable:number}}}
 */

export interface Env {
  ROOMS: DurableObjectNamespace;
  ALLOWED_ORIGIN: string; // p. ej. https://usuario.github.io
  PRESENTER_KEY: string; // secreto (wrangler secret put PRESENTER_KEY), nunca en el repo
}

type Verdict = 'perfecta' | 'impresentable';
type Tallies = Record<string, Record<Verdict, number>>;

const POLL_RE = /^[a-z0-9-]{1,40}$/;

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const m = url.pathname.match(/^\/room\/([a-z0-9-]{4,40})$/);
    if (!m) return new Response('Not found', { status: 404 });
    const origin = req.headers.get('Origin');
    if (origin !== env.ALLOWED_ORIGIN) return new Response('Forbidden', { status: 403 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected websocket', { status: 426 });
    const id = env.ROOMS.idFromName(m[1]);
    return env.ROOMS.get(id).fetch(req);
  },
};

export class Room {
  private tallies: Tallies = {};
  private loaded = false;
  constructor(
    private state: DurableObjectState,
    private env: Env,
  ) {}

  private async load() {
    if (!this.loaded) {
      this.tallies = (await this.state.storage.get<Tallies>('tallies')) ?? {};
      this.loaded = true;
    }
  }

  private broadcast() {
    const msg = JSON.stringify({ type: 'tallies', tallies: this.tallies });
    for (const ws of this.state.getWebSockets()) {
      try {
        ws.send(msg);
      } catch {
        /* socket cerrado */
      }
    }
  }

  async fetch(_req: Request): Promise<Response> {
    await this.load();
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.state.acceptWebSocket(server); // API de hibernación: sin coste mientras no hay mensajes
    server.send(JSON.stringify({ type: 'tallies', tallies: this.tallies }));
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    await this.load();
    if (typeof raw !== 'string' || raw.length > 512) return;
    let msg: { type?: string; poll?: string; verdict?: string; key?: string };
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    if (msg.type === 'vote' && msg.poll && POLL_RE.test(msg.poll) && (msg.verdict === 'perfecta' || msg.verdict === 'impresentable')) {
      // límite simple: 1 voto por socket y encuesta
      const voted = (ws.deserializeAttachment() as string[] | null) ?? [];
      if (voted.includes(msg.poll)) return;
      ws.serializeAttachment([...voted, msg.poll]);
      const t = this.tallies[msg.poll] ?? { perfecta: 0, impresentable: 0 };
      t[msg.verdict] += 1;
      this.tallies[msg.poll] = t;
      await this.state.storage.put('tallies', this.tallies);
      this.broadcast();
    } else if (msg.type === 'reset' && msg.key && msg.key === this.env.PRESENTER_KEY) {
      this.tallies = {};
      await this.state.storage.put('tallies', this.tallies);
      this.broadcast();
    }
  }
}
