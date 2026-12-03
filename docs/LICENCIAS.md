# Registro de licencias y procedencia

Estado: diciembre de 2026. Todo uso público requiere la revisión del área legal del anunciante y de PRISA Media.

## Recursos de marca y de la propuesta original (PPTX)

| Recurso | Archivo(s) | Titular / origen | Uso en este proyecto | Notas |
|---|---|---|---|---|
| Logo Cola & Pola | `assets/source/logo-colapola.png` | Titular de la marca Cola & Pola (vía PPTX) | Sin alterar | Ampliado EDSR ×4. Pedir vector oficial |
| Lata de Cola & Pola (etiqueta oficial) | `assets/source/lata-colapola.png` | Titular de la marca (vía PPTX) | Sin alterar. **Se conservan las advertencias de la etiqueta** (sello "Exceso en azúcares", "Bebida embriagante") | Ampliado EDSR ×4. Pedir render oficial en alta |
| Logos PRISA Media (blanco y color) | `logo-prisa-media-*.png` | PRISA Media | Sin alterar | |
| Logos LOS40, Radioacktiva, Tropicana | `logo-los40.png`, … | PRISA Media / emisoras | Sin alterar. Se presentan como alternativas, nunca como contratadas | |
| Doodles de comida | `doodle-*.png` | Propuesta original | Textura gráfica | Ampliados ×4 |
| Textura de grano amarillo | `fondo-azul-franjas.jpg` (recorte) | Propuesta original | Bandas amarillas del sitio y del video | |
| Fotos de cabina con talentos | `foto-cabina-talento-1..3.png` | Propuesta original (PRISA) | Solo como "referencia de la propuesta original", rotuladas | Aparecen personas reales: **no se recrean sus rostros ni sus voces** |
| Foto amigas comiendo, foto celular | `foto-amigas-comiendo.png`, `foto-celular.png` | Propuesta original | Referencia | Licencia de la foto por confirmar con PRISA |
| Video de referencia "Rock N' Gol" | `video-referencia-rock-n-gol.mp4` | Radioacktiva / PRISA (vía PPTX) | Reproducción a demanda, rotulada como referencia de formato | Reducido a 540 px. No se usa en el spot |

## Recursos generados para esta demostración

| Recurso | Herramienta | Licencia | Procedencia |
|---|---|---|---|
| 48 fotografías gastronómicas (héroes, bases, ingredientes, campana) | FLUX.1 [schnell], Black Forest Labs, vía NVIDIA API Catalog (`ai.api.nvidia.com`) | Pesos Apache-2.0. Salidas sin restricción de la licencia del modelo. Uso del endpoint sujeto a los términos de NVIDIA API Catalog | `assets/generated/provenance.json` (prompt, modelo, tamaño, pasos y fecha UTC de cada imagen) |
| Recortes con alfa | rembg 2.0.88, modelo `isnet-general-use` | MIT (rembg), Apache-2.0 (IS-Net) | `scripts/cutouts.py` |
| Ampliación de logos, lata y doodles | OpenCV 4.14 `dnn_superres`, EDSR ×4 | Apache-2.0 (OpenCV), EDSR (licencia del modelo pre-entrenado del repositorio de referencia) | `scripts/upscale-brand.py` |
| Música y efectos del spot | Síntesis propia (numpy/scipy) | Original del proyecto | `scripts/audio/make_music.py`, `make_mix.py` |
| Efectos de sonido del sitio | Web Audio API sintetizada en el navegador | Original del proyecto | `src/lib/sound.ts` |
| Locución temporal del spot | Kokoro-82M (ONNX), voz de catálogo `em_alex` | Apache-2.0 | `scripts/audio/make_vo.py`. **Voz sintética, no clonada. Temporal: reemplazar por locutor colombiano profesional** |
| Iconos | Conjunto propio en SVG | Original del proyecto | `src/components/Icons.tsx` |

Ninguna imagen generada representa a personas reales identificables ni imita fotografía de producto oficial. La lata y los logos nunca se generaron con IA.

## Software

| Componente | Licencia | Notas |
|---|---|---|
| React, React DOM | MIT | |
| Vite, Vitest | MIT | |
| TypeScript | Apache-2.0 | |
| GSAP 3 (+ ScrollTrigger) | Licencia estándar "no charge" de GSAP (Webflow) | Uso gratuito, incluido el comercial. No se usa en productos que compitan con Webflow |
| qrcode | MIT | QR generado en el cliente |
| Anybody, Urbanist (`@fontsource-variable`) | SIL Open Font License 1.1 | Autoalojadas |
| sharp | Apache-2.0 | Optimización AVIF/WebP |
| Playwright | Apache-2.0 | Pruebas |
| Remotion 4 | **Remotion License**: gratis para individuos y empresas de hasta 3 personas | **PRISA Media o una agencia necesitan una Company License (remotion.pro) para editar o renderizar el video.** Los MP4 entregados ya están renderizados |
| ffmpeg | LGPL/GPL (binario del sistema) | Codificación del spot |
| Cloudflare Workers (referencia en `backend/`) | Código propio; servicio no contratado | Ver `docs/VOTACION_TIEMPO_REAL.md` |

## Textos legales

Las leyendas "El exceso de alcohol es perjudicial para la salud. Ley 30 de 1986." y "Prohíbase el expendio de bebidas embriagantes a menores de edad. Ley 124 de 1994." son las de uso habitual en Colombia. Están **sujetas a revisión jurídica** del anunciante, incluida la versión exigida para piezas audiovisuales y digitales.
