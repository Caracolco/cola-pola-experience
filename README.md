# Cola & Pola × PRISA Media — La combinación perfecta, a nuestra manera

Experiencia comercial inmersiva construida a partir de la propuesta de PRISA Media Colombia para Cola & Pola. Es un micrositio que se recorre con el scroll en 8 escenas. Incluye la demo interactiva **El Tribunal del Sabor**, un **modo presentación** para TV o proyector con votación de sala y un **spot de 45 s** en versión horizontal y vertical.

**Sitio publicado:** https://caracolco.github.io/cola-pola-experience/ · modo presentación: https://caracolco.github.io/cola-pola-experience/?modo=presentacion

> **Publicación autorizada** por el responsable del proyecto el 3 de diciembre de 2026: repositorio público y GitHub Pages. La propuesta original de PRISA Media Colombia tiene una cláusula de confidencialidad. El sitio está fuera de los buscadores (`noindex` y `robots.txt`), pero cualquiera con el enlace puede verlo. Ver [docs/PUBLICACION.md](docs/PUBLICACION.md).
>
> **Separación de planos.** Esto es (1) una *propuesta comercial* y (2) una *demostración tecnológica*. **No es una campaña pública.**
> - Ninguna emisora se da por contratada: LOS40 es la opción inicial; Radioacktiva y Tropicana son alternativas explorables.
> - Los mockups, las reacciones y los resultados del Tribunal son conceptuales o simulados, y así se rotulan en pantalla.

## Qué incluye

| Entregable | Dónde |
|---|---|
| Micrositio (React 19 + TypeScript + Vite + GSAP) | `src/`, `index.html` |
| El Tribunal del Sabor | `src/scenes/Tribunal.tsx`, `src/data/tribunal.ts`, `src/lib/poster.ts` |
| Modo presentación + votación local | `src/components/PresenterHUD.tsx`, `RoomVote.tsx`, `VoteScreen.tsx`, `src/lib/votes/` |
| Backend opcional de votación en tiempo real (**no desplegado**) | `backend/votes-worker/` · [docs/VOTACION_TIEMPO_REAL.md](docs/VOTACION_TIEMPO_REAL.md) |
| Spot 45 s 16:9 y 9:16 (MP4, pósteres, VTT/SRT) | `public/media/` |
| Fuente editable del video (Remotion) | `video/` · [video/README.md](video/README.md) |
| QR | En vivo desde la URL real (modo presentación y Tribunal) e imprimibles en `docs/qr/` (sitio, presentación, votar, tribunal) |
| Capturas escritorio, móvil y TV | `docs/screenshots/` |
| Informe de pruebas | [docs/TEST_REPORT.md](docs/TEST_REPORT.md) |
| Inventario de herramientas, skills y agentes | [docs/INVENTARIO.md](docs/INVENTARIO.md) |
| Registro de licencias y procedencia | [docs/LICENCIAS.md](docs/LICENCIAS.md) · `assets/generated/provenance.json` |
| Limitaciones, pendientes y funciones implementadas | [docs/LIMITACIONES.md](docs/LIMITACIONES.md) |
| Sistema de diseño | [DESIGN.md](DESIGN.md) · [PRODUCT.md](PRODUCT.md) |

## Uso local

Requiere Node 22+.

```bash
npm ci
npm run dev          # desarrollo en http://localhost:5173
npm run build        # tsc + build de producción en dist/ (rutas relativas)
npm run preview      # sirve dist/ en http://localhost:4173
```

### Demo con doble clic (sin servidor ni instalaciones)

```bash
npm run demo:offline
```

Genera la carpeta `cola-pola-demo/`: el JS, el CSS y las fuentes van incrustados en `index.html`, que se abre con doble clic. Se comprime y se envía, e incluye un `LEEME.txt`. Abierta como archivo, la pieza descargable del Tribunal, los subtítulos del video y los QR requieren un servidor local; la interfaz lo indica. Verificación: `node scripts/check-offline.mjs <carpeta>`.

Modos y rutas útiles:

- `?modo=presentacion` abre directamente el modo presentación.
- `#tribunal` lleva a la demo.
- `?poll=pizza-pina#votar` abre la pantalla de voto para celular.
- `?c=hamburguesa:huevo,maduro&v=p#tribunal` abre una combinación compartida.

### Atajos del modo presentación

| Tecla | Acción |
|---|---|
| → / ← / Espacio / AvPág / RePág | Siguiente o anterior "momento"; las escenas fijadas tienen pasos internos |
| 1–9 | Ir al capítulo |
| Inicio / Fin | Principio o cierre |
| V | Video de 45 s |
| T | El Tribunal del Sabor |
| Q | Panel de sala: QR + votación |
| F | Pantalla completa |
| R | Reiniciar la demo (borra votos y estado local; conserva la verificación de edad) |
| Esc | Cerrar paneles o salir |

Los presentadores con *clicker* usan AvPág y RePág.

## Pruebas

```bash
npm run typecheck
npm test             # Vitest: lógica del Tribunal, edad, votación local
npm run test:e2e     # Playwright: escritorio + móvil, flujos, consola, enlaces, 360–2560 px
node scripts/screenshots.mjs http://localhost:4173/ docs/screenshots
```

## Recursos e imágenes

- `assets/source/`: recursos extraídos del PPTX (logos, lata, doodles, fotos, video de referencia).
- `assets/upscaled/`: ampliaciones EDSR ×4 de los mapas de bits del PPTX. Los vectores oficiales siguen pendientes.
- `assets/generated/`: fotografía gastronómica generada con FLUX.1 [schnell] y sus recortes. El prompt, el modelo y la fecha de cada imagen están en `provenance.json`.
- `scripts/optimize-images.mjs`: convierte todo a AVIF/WebP responsivo en `public/img/` y escribe `src/data/image-manifest.json`. Nunca amplía por encima del tamaño original.

## Publicidad responsable

- Control de edad (18+) antes de cualquier contenido.
- Leyendas legales visibles en todo momento: Ley 30 de 1986 y Ley 124 de 1994, sujetas a revisión jurídica del anunciante.
- La comida es el tema y nunca se muestra a nadie bebiendo.
- No hay mecánicas de compra, consumo, retos de cantidad ni participación de menores.
- No se asocia el producto con éxito, aceptación social, salud ni rendimiento.

## CI/CD

- `.github/workflows/ci.yml`: tipos, pruebas unitarias, build y Playwright en cada push o PR.
- `.github/workflows/deploy-pages.yml`: despliegue a GitHub Pages en cada push a `main`, con autorización registrada en [docs/PUBLICACION.md](docs/PUBLICACION.md). También se puede lanzar a mano.
- Pruebas contra el sitio publicado: `BASE_URL=https://caracolco.github.io/cola-pola-experience/ npm run test:e2e`.

Vite usa `base: './'`, de modo que el mismo build funciona en `https://<usuario>.github.io/cola-pola-experience/`, en un dominio propio o servido localmente.
