# Votación multidispositivo

## Lo que está implementado y funcionando: modo local

- `src/lib/votes/local.ts` guarda los votos en `localStorage` (`cp:votes:v1`) y los difunde entre pestañas del **mismo navegador** con `BroadcastChannel`.
- En el modo presentación (tecla **Q**) el panel de sala muestra barras, botones +1 para que el presentador registre votos a mano alzada, y dos QR:
  - uno a la pantalla de voto (`?poll=…#votar`);
  - otro al sitio.
- La interfaz **dice siempre** "Modo local: votos de este navegador y sus pestañas". No hay sincronización real entre celulares y pantalla, y no se simula.
- Un celular que escanea el QR vota en **su propio** almacenamiento local. Es útil para mostrar la experiencia móvil, no para sumar a la pantalla.

## Lo que está diseñado pero no desplegado: tiempo real

La arquitectura recomendada es Cloudflare Workers con Durable Objects y WebSocket (`backend/votes-worker/`):

```
Celulares (#votar) ──ws──┐
                         ├─► Worker /room/:sala ─► Durable Object "Room"
Pantalla (presentación) ─┘        (valida Origin)    · conteos en storage
                                                     · broadcast {tallies}
                                                     · 1 voto por socket y encuesta
                                                     · reset con clave de presentador (secreto)
```

- El cliente ya existe en `src/lib/votes/websocket.ts`, con reconexión exponencial y cola de envíos. Se activa **solo** si el build tiene `VITE_VOTES_WS_URL`.
- Sin esa variable, la app usa el modo local y lo declara.
- La interfaz de transporte (`VoteTransport`) es común, así que la UI no cambia.

### Alternativas evaluadas

| Opción | Pros | Contras |
|---|---|---|
| **Cloudflare Worker + Durable Object** (recomendada) | WebSocket nativo, hibernación (no cobra en reposo), latencia baja, una "sala" por reunión, sin base de datos que administrar | Requiere cuenta Cloudflare; Durable Objects con almacenamiento SQLite |
| Supabase Realtime | Postgres + canales; panel visual | Más piezas (tabla, RLS, clave anon expuesta al cliente); el plan gratuito pausa proyectos inactivos |
| Firebase Realtime DB | SDK maduro, reglas de seguridad | SDK pesado para el bundle; reglas a mantener; vínculo con facturación de GCP |

### Pasos para activarlo (requieren tu aprobación: crean una cuenta o servicio externo)

1. Crear la cuenta de Cloudflare (o usar la de PRISA).
2. Copiar `wrangler.toml.example` a `wrangler.toml` y fijar `ALLOWED_ORIGIN` con la URL publicada.
3. Ejecutar:

   ```bash
   npx wrangler secret put PRESENTER_KEY
   ```

   y luego:

   ```bash
   npx wrangler deploy
   ```

4. Compilar el micrositio con:

   ```bash
   VITE_VOTES_WS_URL=wss://colapola-votes.<cuenta>.workers.dev/room/<sala> npm run build
   ```

5. Verificar con 2 o más celulares reales en redes distintas antes de la reunión.

Costos: con el volumen de una reunión (decenas de votos), lo esperable es quedarse dentro de la capa gratuita de Workers, pero **no se ha contratado ni activado nada** y conviene confirmarlo con las condiciones vigentes de Cloudflare.
