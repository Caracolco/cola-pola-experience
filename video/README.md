# Spot 45 s — Cola & Pola × PRISA Media

> **Propuesta conceptual · Confidencial PRISA Media Colombia.** No publicar ni compartir fuera del equipo
> hasta tener autorización expresa. La **locución es sintética temporal (scratch)** y debe reemplazarse por
> un locutor profesional colombiano antes de cualquier uso público.

Proyecto Remotion autónomo (tiene su propio `package.json`), separado del micrositio. Genera dos versiones
del mismo spot. La vertical se recompone escena por escena; no es la horizontal con barras negras.

| Composición | Formato | Salida |
|---|---|---|
| `Spot16x9` | 1920×1080, 30 fps, 1350 fotogramas | `../public/media/colapola-45s-16x9.mp4` |
| `Spot9x16` | 1080×1920, 30 fps, 1350 fotogramas | `../public/media/colapola-45s-9x16.mp4` |

Además: pósteres JPG (`*-poster.jpg`) y subtítulos `colapola-45s.es.vtt` / `.srt` en `../public/media/`.

## Editar

```bash
cd video
npm ci
npm run dev        # Remotion Studio: previsualiza ambas composiciones
```

| Dónde | Qué |
|---|---|
| `src/Spot.tsx` | Línea de tiempo (7 escenas), subtítulos quemados, rótulo de esquina y audio |
| `src/scenes/S1…S7*.tsx` | Una escena por bloque del guion. Cada una lee `useLayout()` para recomponer en vertical |
| `src/components/index.tsx` | Piezas reutilizables: `Photo` (Ken Burns), `Tag`, `Stamp` (sello con sacudida), `Kinetic` (tipografía Anybody por ejes), `Waveform` (onda conducida por la voz), `Doodle`, `Cut`, `Label` |
| `src/theme.ts` | Paleta de la marca, tipografías y curvas de animación |
| `src/data/timeline.json` | Inicio de cada frase, instantes de los sellos y textos de subtítulo. **Lo genera `make_mix.py`; no editar a mano** |
| `src/data/vo-env.json` | Envolvente de la voz por fotograma (onda). Generado |
| `src/scenes/S7Cierre.tsx` (`LEGAL`) | Leyendas legales finales (sujetas a revisión del área legal del cliente) |

## Pipeline completo (desde la raíz del repositorio)

```bash
# 1. Locución scratch (Kokoro-82M, offline). Requiere: pip install kokoro-onnx soundfile
#    y los modelos kokoro-v1.0.onnx + voices-v1.0.bin (release model-files-v1.0 de thewh1teagle/kokoro-onnx)
python3 scripts/audio/make_vo.py /ruta/a/modelos
# 2. Música original (numpy/scipy, sin muestras externas)
python3 scripts/audio/make_music.py
# 3. Mezcla + SFX + ducking + máster (-16 LUFS, -1.5 dBTP) + timeline.json + vo-env.json + VTT/SRT
python3 scripts/audio/make_mix.py
# 4. Imágenes para el video (copia y procesa assets/; no modifica los originales)
python3 video/scripts/prepare_assets.py
```

Los guiones de locución y subtítulos están en `scripts/audio/vo_lines.json`; los tiempos, en `PLAN` de
`make_mix.py`. Si cambias una frase, vuelve a correr los pasos 1 a 3. Los sellos del veredicto se
sincronizan solos porque se leen de `timeline.json`.

Dependencias de Python: `numpy`, `scipy`, `soundfile`, `Pillow`, `kokoro-onnx` (solo para el paso 1), además de `ffmpeg` en el PATH.

## Renderizar

```bash
cd video
npx remotion render Spot16x9 out/master-16x9.mp4 --concurrency=4 --crf=14
npx remotion render Spot9x16 out/master-9x16.mp4 --concurrency=4 --crf=14
bash scripts/encode_final.sh out/master-16x9.mp4 out/master-9x16.mp4
```

`encode_final.sh` produce los MP4 de entrega con H.264 en 2 pasadas (≈2,85 Mb/s) y AAC 192k a 48 kHz
estéreo tomado directamente de `public/audio/mix.wav`, con `faststart`. También genera los pósteres.
Cada render completo tarda unos 2 minutos con 4 núcleos (más 1–2 minutos de codificación final).

Para revisar fotogramas sueltos:

```bash
npx remotion render Spot9x16 out/frames --frames=510,930,1300 --image-format=jpeg --sequence
```

`remotion.config.ts` apunta al `chrome-headless-shell` de Playwright porque el entorno de producción no
podía descargar el navegador de Remotion. En otra máquina puedes borrar `setBrowserExecutable`.

## Licencias de los componentes

| Componente | Licencia / origen |
|---|---|
| Locución | Kokoro-82M (Apache-2.0), voz sintética de catálogo `em_alex`. **No es una voz clonada.** Es temporal |
| Música y SFX | Originales, sintetizados por código en `scripts/audio/` (sin muestras ni música comercial) |
| Tipografías | Anybody y Urbanist (SIL OFL 1.1), autoalojadas desde `@fontsource-variable` |
| Fotografía de alimentos | Generada con FLUX.1-schnell (Apache-2.0). Es ilustrativa, no es fotografía de producto |
| Lata, logos, doodles, textura | Propiedad de sus titulares (Cola & Pola, PRISA Media, emisoras). Se usan sin alterar. Son ampliaciones EDSR ×4 de los mapas de bits del PPTX |
| Remotion | Licencia Remotion: gratuita para individuos y empresas de hasta 3 personas. Para que PRISA Media o una agencia lo edite o renderice se requiere *Company License* (remotion.pro) |

Más detalle en [`PRODUCTION_NOTES.md`](PRODUCTION_NOTES.md).
