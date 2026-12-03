# Notas de producción — spot 45 s

Estado: **propuesta conceptual, confidencial (PRISA Media Colombia)**. No es una pieza final al aire.

## Entregables (`public/media/`)

| Archivo | Formato | Tamaño |
|---|---|---|
| `colapola-45s-16x9.mp4` | 1920×1080 · 30 fps · 1350 fotogramas · 45,000 s · H.264 High yuv420p ≈2,83 Mb/s · AAC-LC 48 kHz estéreo 192k · faststart | 16,33 MiB (17 128 437 B) |
| `colapola-45s-9x16.mp4` | 1080×1920 · mismas especificaciones | 16,31 MiB (17 105 260 B) |
| `colapola-45s-16x9-poster.jpg` | 1600×900, JPEG calidad 82, fotograma de 44,2 s (cierre con leyenda legal) | 207 KB |
| `colapola-45s-9x16-poster.jpg` | 1080×1920, JPEG calidad 82, mismo fotograma | 246 KB |
| `colapola-45s.es.vtt` / `.es.srt` | 14 frases, tiempos idénticos a la mezcla | 1 KB |

Audio entregado (medido sobre el AAC de ambos MP4): **−16,0 LUFS integrados · −1,5 dBTP · LRA 3,0 LU**.

## Qué se verificó

- **Duración exacta.** 1350 fotogramas a 30 fps = 45,000 s en ambas versiones (ffprobe `-count_frames` → `nb_read_frames` = 1350).
- **Formato.** H.264 High, yuv420p; AAC-LC 48 kHz estéreo a 192 kb/s; `faststart` (el átomo `moov` va antes de `mdat`).
- **Sonoridad.** −16,0 LUFS integrados y pico verdadero ≤ −1,5 dBTP, medidos con `loudnorm` sobre el WAV máster y de nuevo sobre el AAC entregado.
- **Hojas de contacto.** Se revisaron hojas de 16 fotogramas por versión en dos rondas de prueba y en el primer render completo. En el render final se revisaron puntualmente, sobre los MP4 entregados: los fotogramas alrededor de los sellos, el cierre, los pósteres y un fotograma de mucho movimiento a resolución completa (para juzgar la compresión). Antes del primer render completo se corrigieron estos problemas:
  - títulos verticales que se desbordaban;
  - texto que se veía a través de los paneles SÍ/NO;
  - el titular "perfecta" encima de la lata;
  - el teléfono que tapaba "CONVOCANDO";
  - sellos de veredicto solapados;
  - la franja de emisoras tapada por la tarjeta;
  - la campana de la prueba a ciegas demasiado recortada;
  - el subtítulo encima de la lata en vertical.

  Refinamiento después del primer render completo:
  - en vertical, la tarjeta del veredicto tapaba la etiqueta "¡Eso no se le hace a un perro!". Ahora el debate sale junto con la tarjeta del perro y el veredicto entra con la palabra "veredicto";
  - en el cierre horizontal, "CONVERSACIÓN." quedaba tangente a la lata.
- **Sincronía de los sellos.** "COMBINACIÓN PERFECTA" cae en 30,80 s y "COMPLETAMENTE IMPRESENTABLE" en 32,61 s. Se comprobó en los MP4 entregados: los picos de energía del audio caen en 30,80 s y 32,61 s, y los fotogramas muestran el sello en ese instante. Ambos coinciden con la palabra dicha, el golpe sintetizado y la sacudida de cámara, porque Remotion lee los tiempos de `timeline.json`, que genera el mismo script que hace la mezcla.
- **Leyendas legales.** Aparecen completas y legibles en el cierre (≈ 39,5–45 s) en ambas versiones. El rótulo "Propuesta conceptual · Confidencial PRISA Media Colombia" está visible durante todo el spot.

## Principios de publicidad responsable aplicados

- No aparece nadie bebiendo, no hay personas identificables ni menores. La lata aparece como producto, sin consumo.
- Ningún texto asocia el alcohol con éxito, aceptación social o rendimiento. El mensaje gira en torno a gustos y conversación.
- La convocatoria del mockup dice "solo mayores de 18". El cierre incluye "Contenido dirigido exclusivamente a mayores de 18 años".
- No hay cifras inventadas: ni audiencia, ni alcance, ni resultados.
- Los logos de LOS40 (primero), Radioacktiva y Tropicana aparecen solo como **opciones**, con el rótulo "Emisora por definir · recreación conceptual". La publicación de ejemplo dice "emisora aliada". Nada sugiere una emisora contratada.
- Las piezas ficticias están rotuladas:
  - teléfono: "Mockup conceptual · no son publicaciones reales";
  - tarjetas: "Propuesta de ejemplo" y "Combinación de ejemplo enviada por la audiencia";
  - prueba a ciegas: "Recreación conceptual" y la etiqueta "EXTENSIÓN ADICIONAL".
- La lata, los logos y los doodles se usan sin recolorear, recortar ni redibujar. Las advertencias de la lata se mantienen.

## Desviaciones respecto al guion

1. **Subtítulos quemados.** Se suprimen cuando el texto cinético en pantalla ya repite la locución palabra por palabra: las preguntas iniciales, el insight, "La combinación perfecta, a nuestra manera" y el cierre. Así se evita duplicar el texto. Los `.vtt` y `.srt` sí contienen las 14 frases completas, para el reproductor del sitio.
2. **Ortografía fonética para la locución sintética.** El modelo lee "Cola y Pola, y Prisa Media". El subtítulo muestra la grafía de marca, "Cola & Pola y PRISA Media".
3. **El veredicto se partió en dos frases**, "¿perfecta?" y "¿o completamente impresentable?", con un corte de música de 0,25 s antes del primer sello. La razón: Kokoro comprime los puntos suspensivos y el sello quedaba ambiguo. El subtítulo las une en una sola línea.
4. **El cierre se locuta a 1,1× de velocidad** ("Diferentes gustos. Una gran conversación. Cola & Pola y PRISA Media."), para que termine antes de 44,9 s y quede espacio para el remate musical.
5. **Contenido de ejemplo inventado y rotulado como tal:**
   - combinaciones de las tarjetas;
   - citas del debate ("¡Eso es un clásico!" / "¡Eso no se le hace a un perro!");
   - texto que se escribe en el teléfono;
   - ingredientes de la prueba a ciegas (chicharrón, bocadillo, queso).

   Los pasos del programa ("Se presenta la combinación / Empieza el debate / Llega el veredicto") vienen del PPTX.

## Limitaciones conocidas (antes de cualquier uso público)

- **La locución es scratch.** La voz Kokoro `em_alex` (es-419) suena a español latinoamericano neutro, no a acento colombiano, y tiene prosodia de TTS. Hay que reemplazarla por un locutor profesional colombiano. Basta con sustituir los WAV de `public/audio/vo/` y volver a correr `make_mix.py`: los sellos y la onda se resincronizan solos.
- **La música es una maqueta original sintetizada** (cumbia-pop a 120 BPM). Sirve como referencia de ritmo y estructura. Para una pieza al aire conviene producirla con un compositor o adquirir una licencia de librería.
- **Fotografía de alimentos generada por IA** (FLUX.1-schnell, 1344×768). Se amplió 1,43× con Lanczos para 1080p, así que a tamaño completo puede verse algo blanda. No representa producto real ni puntos de venta.
- **La lata y los logos son ampliaciones EDSR ×4** de los mapas de bits de baja resolución del PPTX. Se ven correctos a este tamaño, pero hay que pedir a las marcas los vectores o PNG oficiales en alta resolución.
- **Las leyendas legales** son las del brief y están **sujetas a revisión del área legal del cliente**: texto, duración en pantalla, tamaño y posición. En vertical ocupan una franja inferior de 230 px. En horizontal, de 118 px.
- **Compresión.** Para quedar en ≤ 18 MB, el video va a ≈ 2,85 Mb/s. Las texturas granuladas y los zooms rápidos pueden mostrar algo de suavizado. Para emisión o festivales, renderiza con `--crf=14` y entrega el máster sin la segunda codificación.
- **Licencia de Remotion.** Es gratuita para individuos y empresas de hasta 3 personas. Si PRISA Media o una agencia van a editar o renderizar este proyecto, necesitan una *Company License*.
- La foto `venda.jpg` se generó pero no se usa en el corte final.
