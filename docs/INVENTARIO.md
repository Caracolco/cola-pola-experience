# Inventario de herramientas, skills y agentes

Qué había disponible en el entorno, qué se usó, para qué y qué se descartó.

## Agentes

| Agente | Uso |
|---|---|
| Agente principal (Claude Code, sesión en la nube) | Dirección general, análisis del PPTX, micrositio, Tribunal, modo presentación, pruebas, documentación |
| Sub-agente *fork* "Producir video 45 s" | Producción completa del spot en Remotion: guion por código de tiempo, locución temporal, música y SFX originales, mezcla, render 16:9 y 9:16, subtítulos y documentación (`video/`) |
| Agente independiente "director creativo evaluador" (contexto limpio, sin acceso a la conversación) | Una ronda completa de revisión crítica sobre capturas y código, con veredicto "corregir". Todas las correcciones materiales se aplicaron. La segunda ronda de evaluación no se hizo: se cerró antes por pedido del usuario. Ver `docs/TEST_REPORT.md` |

## Skills

| Skill | Uso |
|---|---|
| `impeccable` | Dirección de diseño:<br>• contrato de dirección en `.impeccable/surfaces/index-html.md` y reglas de oficio<br>• revisión del primer viewport<br>• `DESIGN.md` |
| `nvidia-skills:nvidia-skill-finder` | Consultado antes de usar NVIDIA (indicación del usuario). Rutas: el endpoint alojado FLUX.1 [schnell] en `ai.api.nvidia.com` |
| `remotion-best-practices` | Usada por el sub-agente del video (composición, `staticFile`, fuentes, render) |
| Otras disponibles no usadas | `hyperframes*`, porque se eligió Remotion según el brief. `superdesign` y `refero`: su MCP no conectó en este entorno. `cloudflare:*`: no se activa ningún servicio sin aprobación. `pptx`: el PPTX se analizó desempaquetando el OOXML directamente |

## Servicios y conectores

| Servicio | Uso | Observación |
|---|---|---|
| NVIDIA API Catalog (`ai.api.nvidia.com`) | Generación de imágenes FLUX.1 [schnell] | Autenticación inyectada por el proxy del entorno; no hay claves en el repositorio. FLUX.1 [dev] superó el tiempo de espera. El TTS de NVIDIA no estaba disponible por HTTP |
| GitHub (CLI `gh`) | Crear el repositorio privado | El token del entorno no era válido. El push se hace con la integración de GitHub de la sesión una vez exista el repositorio |
| Claude Artifacts / Docs / Google Drive | **No usados a propósito** | Publicarían o compartirían contenido confidencial |
| MCP de Cloudflare, Figma, Refero y otros | Sin conexión (el proxy los bloquea) | No eran necesarios |

## Herramientas de línea de comandos y librerías

| Herramienta | Versión | Uso |
|---|---|---|
| Node.js | 22 | Build, scripts |
| Vite / React / TypeScript | 8 / 19 / 7 | Micrositio |
| GSAP + ScrollTrigger | 3.15 | Animación por scroll, pines, beats del modo presentación |
| sharp | 0.35 | AVIF/WebP responsivos |
| qrcode | 1.5 | QR en cliente y QR imprimibles |
| Vitest + jsdom | 5 | Pruebas unitarias |
| Playwright + Chromium preinstalado | 1.63 | Pruebas e2e, capturas, auditoría visual |
| Remotion | 4.0.548 | Video editable |
| ffmpeg / ffprobe | sistema | Codificación, verificación de duración, fps y sonoridad |
| Python 3 + Pillow, numpy, scipy, soundfile | — | Hojas de contacto, síntesis de audio |
| rembg (IS-Net) | 2.0.88 | Recortes con alfa |
| OpenCV contrib (dnn_superres, EDSR ×4) | 4.14 | Ampliación de logos, lata y doodles |
| kokoro-onnx + onnxruntime | 0.6.1 / 1.29 | Locución temporal sintética (es-419) |
| Lighthouse (vía `npx`) | — | Auditoría de rendimiento y accesibilidad |
