# Product

<!-- impeccable:product-schema 1 -->

> Registro inferido del brief escrito del usuario (3-dic-2026). El usuario pidió avanzar sin preguntas
> sobre decisiones menores; los puntos marcados *(inferido)* no fueron confirmados uno a uno.

## Platform

web

## Stack

React + TypeScript + Vite, CSS propio, GSAP/ScrollTrigger, Playwright, GitHub Actions → GitHub Pages
(stack recomendado en el brief; detalles delegados).

## Users

- **Equipo comercial de PRISA Media Colombia** que conduce una reunión con el cliente en TV, proyector o
  laptop, sin PowerPoint, avanzando por capítulos con teclado o clicker.
- **Equipo de marca Cola & Pola (cliente)** que evalúa la propuesta durante y después de la reunión,
  en escritorio o celular, y que debe sentir cómo se viviría la campaña.
- Audiencia final hipotética de la campaña: adultos mayores de 18 años en Colombia (no es usuaria de esta
  pieza; solo se representa de forma conceptual).

## Product Purpose

Presentar la propuesta comercial "La combinación perfecta, a nuestra manera" de PRISA Media para Cola & Pola
como una experiencia que ya demuestra la campaña: narrativa por scroll, video de 45 s, demo interactiva
(El Tribunal del Sabor) y modo presentación en vivo. Éxito: el cliente entiende el concepto, la mecánica
(convocatoria → debate en radio → veredicto → prueba a ciegas → extensión digital) y quiere implementarla.

## Positioning

Solo PRISA Media puede llevar el debate de combinaciones a cabinas reales de LOS40, Radioacktiva o
Tropicana con sus talentos y convertirlo en contenido; la pieza lo demuestra con una demo jugable en
lugar de describirlo.

## Operating Context

Reunión comercial presencial o remota; pantalla grande y teclado/clicker; el cliente puede escanear un QR
para abrir la demo en su celular. Material confidencial: el PPTX original tiene cláusula de propiedad y
confidencialidad de Prisa Media Colombia.

## Capabilities and Constraints

- LOS40 como opción inicial; Radioacktiva y Tropicana como alternativas explorables. Ninguna se presenta como contratada.
- Prohibido inventar cifras de audiencia, precios, alcances, compromisos o resultados.
- Resultados de la demo: simulados y etiquetados permanentemente como datos de demostración.
- Sin backend: votación local (localStorage + BroadcastChannel); sincronización real entre dispositivos solo con backend autorizado (no activado).
- No se publica nada públicamente sin autorización expresa; repositorio privado.
- Cola & Pola es bebida alcohólica: control de mayoría de edad, advertencias legales, sin vincular consumo con éxito, aceptación, salud o rendimiento, sin mecánicas de compra/consumo/premios, sin elementos dirigidos a menores.

## Brand Commitments

- Identidad Cola & Pola: azul intenso, amarillo, rojo, bandas amarillas con textura granulada, doodles de comida en línea amarilla, logo y lata oficiales sin alteraciones (incluido el sello "Exceso en azúcares").
- Concepto central intocable: "LA COMBINACIÓN PERFECTA, A NUESTRA MANERA".
- Veredictos oficiales: "COMBINACIÓN PERFECTA" o "COMPLETAMENTE IMPRESENTABLE".
- Tono: colombiano, divertido, dinámico, auténtico; audiencia exclusivamente adulta.

## Evidence on Hand

- `assets/source/`: logos (Cola & Pola, PRISA Media, LOS40, Radioacktiva, Tropicana), lata, fotos de la propuesta, doodles, fondos, video de referencia "Rock N' Gol" (Radioacktiva). Resolución baja en logos y lata (escalados x4 con EDSR en `assets/upscaled/`; pedir vectores oficiales).
- `assets/generated/`: fotografía gastronómica generada (FLUX.1 [schnell], Apache-2.0) con procedencia en `provenance.json`.
- No hay cifras, testimonios, tarifas ni resultados reales: no fabricarlos.

## Product Principles

1. Demostrar la campaña, no describirla.
2. La marca Cola & Pola siempre es protagonista; PRISA Media respalda.
3. Honestidad visible: lo conceptual y lo simulado se rotula como tal.
4. Responsabilidad publicitaria por diseño, no como nota al pie.
5. Funciona igual de bien conducido en una sala que explorado a solas en un celular.

## Accessibility & Inclusion

WCAG 2.2 AA como objetivo: navegación completa por teclado, `prefers-reduced-motion`, contraste AA sobre azul,
audio nunca automático, subtítulos en el video.
