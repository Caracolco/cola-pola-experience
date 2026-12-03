# Informe de pruebas

Fecha: 3 de diciembre de 2026. Entorno: build de producción servido con `vite preview` y Chromium 1243 (headless) con Playwright 1.63.

## Resumen

| Prueba | Resultado |
|---|---|
| TypeScript (`tsc --noEmit`) | Sin errores |
| Unitarias (Vitest) | **12 de 12** |
| E2E (Playwright, escritorio y móvil) | **29 de 29**, más 9 omitidas por diseño (ver abajo) |
| Errores de consola | 0 (verificado en el recorrido completo) |
| Video 16:9 | 1920×1080, 30 fps, 1350 cuadros, **45,000 s** |
| Video 9:16 | 1080×1920, 30 fps, 1350 cuadros, **45,000 s** |
| Sonoridad del spot | −16 LUFS integrados, pico real −1,5 dBTP |
| Lighthouse escritorio | Rendimiento **100**, accesibilidad **100**, buenas prácticas **100**, SEO 58 (deliberado) |
| Lighthouse móvil | Rendimiento **95**, accesibilidad **100**, buenas prácticas **100**, SEO 58 (deliberado) |

## Verificación del sitio publicado

URL: https://caracolco.github.io/cola-pola-experience/ (3 de diciembre de 2026)

| Prueba | Resultado |
|---|---|
| E2E contra el sitio publicado (`BASE_URL=… npm run test:e2e`) | **29 de 29**, escritorio y móvil |
| Lighthouse del sitio publicado, escritorio | Rendimiento **100**, accesibilidad **100**, buenas prácticas **100**. LCP 0,5 s |
| Lighthouse del sitio publicado, móvil | Rendimiento **97**, accesibilidad **100**, buenas prácticas **100**. LCP 2,1 s |
| SEO | 63, deliberado: `noindex` y `robots.txt` con `Disallow: /` |

**Error encontrado y corregido al publicar:** la máscara del brillo de la lata usaba un `url()` relativo dentro de una variable CSS. En GitHub Pages se resolvía contra `/assets/` y daba 404 repetidos. El servidor local devolvía `index.html` con estado 200, por eso no aparecía en las pruebas locales.

Correcciones:

- La URL es ahora absoluta.
- El brillo ya no se desborda de la silueta de la lata.
- Las pruebas e2e revisan también las imágenes de CSS y exigen el tipo `image/*`, para que este caso no vuelva a pasar inadvertido.

## Cobertura E2E (`tests/e2e/experience.spec.ts`)

- **Control de edad:** bloquea el contenido y persiste el consentimiento.
- **Recorrido de las 8 escenas:** sin errores de consola; enlaces e imágenes propias responden 200.
- **Video:** archivo MP4 y subtítulos VTT presentes en el diálogo; no hay audio en autoplay.
- **Tribunal del Sabor:**
  - flujo completo (base, ingredientes, veredicto, resultados simulados rotulados y pieza descargable);
  - combinación compartida por URL;
  - límite de 3 acompañamientos.
- **Modo presentación:** teclas, capítulos (incluido el salto inmediato tras la carga), QR, panel de sala y reinicio.
- **Pantalla de voto `#votar`:** registra el voto localmente.
- **Desbordamiento horizontal:** ninguno a 360, 414, 768, 1024, 1280, 1920 y 2560 px.
- **Movimiento reducido:** contenido estático y legible.
- **Accesibilidad básica:**
  - enlace para saltar al contenido;
  - todas las imágenes con `alt`;
  - botones con nombre accesible.

**Omitidas (9):** pruebas que solo aplican a un perfil, como el teclado físico en el perfil móvil y el giroscopio en escritorio.

## Ronda de revisión creativa independiente

Un agente evaluador con contexto limpio revisó capturas y código. Veredicto: **corregir**. Se aplicaron las correcciones materiales:

| Hallazgo | Corrección |
|---|---|
| Barra legal cortada en móvil | La barra mide su altura (ResizeObserver) y la publica en `--legal-h`, y las escenas reservan ese espacio |
| Rótulos de honestidad fuera del primer viewport | Los rótulos "Mockups conceptuales" y "Ninguna emisora se da por contratada" pasaron junto al lead |
| Rojo usado fuera de "impresentable" y "&" | Pasaron a amarillo o navy:<br>• luz AL AIRE<br>• cita del Talento B<br>• chip seleccionado<br>• insignia de la prueba a ciegas<br>• botón "Dar el veredicto"<br>• indicadores del ticker |
| Rótulos tipo *eyebrow* sobre títulos | La insignia de la prueba a ciegas y el remitente del tiquete quedaron debajo |
| Tildes cortadas por las máscaras (CONVERSACIÓN) | Las máscaras ganan holgura superior |
| PERFECTA lavada durante el scrub | Arranca opaca, y el ancho tipográfico solo se estira |
| Estados inactivos oliva y voces tenues | Tinta azulada sólida, sin opacidad; las voces salen en el veredicto |
| Caja punteada anidada en resultados | Eliminada; la insignia "Datos de demostración" es ahora una etiqueta |
| Imágenes débiles | Póster nítido del video de referencia (fotograma de 6 s); chicharrón y maduros regenerados |
| **Riesgo legal:** "Hamburguesa mañanera" y "Eso es un desayuno" asociaban el producto al consumo matutino | Cambiados por "Criolla", "El huevo le sobra." y "¡El huevo le roba el show a la carne!" |
| Sugerencias de techo | Implementadas:<br>• debate votable en el hero<br>• lata con inclinación de reposo y sombra de contacto<br>• el cierre retoma el veredicto del Tribunal |

La segunda ronda de evaluación no se hizo: el cierre se adelantó por pedido del usuario. Las capturas posteriores a las correcciones están en `docs/screenshots/`.

## Lighthouse

Se ejecutó con Lighthouse 12 contra el build local (`vite preview`), en los perfiles de escritorio y móvil. El resumen de los resultados está en `docs/lighthouse.json`.

El SEO bajo es intencional: el sitio lleva `noindex, nofollow, noarchive` por confidencialidad. Se agregó además un `robots.txt` con `Disallow: /`. Al publicar con autorización, hay que quitar ambos si se quiere indexación. En local no hay compresión del servidor ni CDN, así que el rendimiento publicado puede ser igual o mejor.

## Cómo reproducir

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run preview
npm run test:e2e
```

`npm run preview` sirve `dist/` y debe seguir corriendo, en otra terminal, mientras se ejecuta `npm run test:e2e`.
