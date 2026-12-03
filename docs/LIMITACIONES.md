# Limitaciones, pendientes y funciones implementadas

## Implementado

| Función | Estado |
|---|---|
| Micrositio de 8 escenas (React 19, TypeScript, Vite, GSAP con ScrollTrigger) | Listo |
| Control de edad 18+ con consentimiento por 30 días | Listo (no verifica identidad) |
| Barra legal persistente (Ley 30 de 1986, Ley 124 de 1994) | Lista, sujeta a revisión jurídica |
| Primer debate votable en el hero ("¿la pizza lleva piña?") | Listo, alimenta el marcador local |
| Debates con tipografía cinética, concepto y flujo AUDIENCIA → CONTENIDO DIGITAL | Listo |
| Convocatoria con 8 categorías y mockups rotulados como conceptuales | Listo |
| Cabina en 3 etapas con sellos de veredicto (sin voces ni rostros clonados) | Listo |
| Prueba a ciegas, rotulada como extensión adicional | Lista |
| **El Tribunal del Sabor** | Listo:<br>• base y hasta 3 ingredientes<br>• composición animada y veredicto<br>• resultados simulados y rotulados<br>• pieza PNG 4:5 o 9:16<br>• enlace para abrir la combinación en otro dispositivo |
| Selector de emisora (LOS40 como opción inicial; Radioacktiva y Tropicana como alternativas) | Listo |
| Cierre que retoma el veredicto que la persona dio en el Tribunal | Listo |
| Modo presentación | Listo:<br>• pantalla completa y teclas<br>• capítulos y beats<br>• video<br>• QR con la URL real<br>• reinicio y escala para TV |
| Votación de sala | Local: localStorage y BroadcastChannel entre pestañas del mismo equipo |
| Backend de votación en tiempo real (Cloudflare Worker con Durable Object) | Solo código de referencia, **no desplegado** |
| Spot de 45 s | 16:9 y 9:16, 30 fps, subtítulos VTT/SRT, leyendas legales y fuente editable en Remotion |
| CI | GitHub Actions: tipos, unitarias, build y Playwright |
| Despliegue a Pages | Publicado y verificado en https://caracolco.github.io/cola-pola-experience/; se actualiza con cada push a `main` |

## Limitaciones conocidas

- **Votación entre dispositivos.** No existe. La votación sincroniza solo las pestañas de un mismo navegador. Los celulares del público necesitan el backend opcional, que no está desplegado, y la interfaz no simula lo contrario.
- **Publicación.** El sitio está en GitHub Pages desde el 3 de diciembre de 2026, con autorización expresa: https://caracolco.github.io/cola-pola-experience/. Pages no tiene control de acceso, así que cualquiera con el enlace puede verlo; los buscadores no lo indexan.
- **Recursos de marca.** Logos y lata provienen del PPTX, ampliados con EDSR ×4. Faltan los vectores oficiales y el packshot en alta.
- **Locución.** La del spot es temporal y sintética (Kokoro, voz de catálogo, no clonada). Debe reemplazarla un locutor profesional.
- **Música y efectos.** Son originales, sintetizados para el proyecto, y funcionales. Una versión de producción pediría música compuesta o licenciada.
- **Fotografía.** La fotografía gastronómica fue generada con FLUX.1 [schnell] y sirve para la demo. Para campaña conviene una sesión fotográfica real.
- **Remotion.** PRISA o su agencia necesitan una Company License para re-renderizar el video.
- **Control de edad.** Es una declaración del usuario, no una verificación de identidad.
- **Revisión creativa.** Hubo una ronda completa de revisión independiente y se aplicaron sus correcciones. La segunda ronda de evaluación no se hizo: se cerró antes para priorizar una demo funcional, a pedido del usuario.

## Pendientes antes de una campaña pública

1. Autorización del anunciante para cualquier uso público fuera de esta demostración. La publicación de la demo quedó autorizada el 3 de diciembre de 2026.
2. Revisión jurídica de las leyendas y de las mecánicas de participación.
3. Recursos oficiales de marca en alta resolución o vector.
4. Locutor y música definitivos.
5. Backend de votación desplegado y aprobado (costos y privacidad), si se quiere voto del público en vivo.
6. Política de datos personales si la convocatoria real recibe envíos de oyentes.
