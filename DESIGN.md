# DESIGN.md — Cola & Pola × PRISA Media

Sistema visual del micrositio. Fuente de verdad: `src/styles/global.css` (tokens) y `src/styles/scenes.css` (escenas).

## Tesis

La página es la campaña funcionando, no una presentación sobre ella. Cada escena convierte un debate de comida en un objeto con el que se puede jugar: etiquetas de opinión, sellos de veredicto y una bandeja misteriosa.

## Color

| Token | Valor | Uso |
|---|---|---|
| `--azul-700` → `--azul-900` | `#0237C1` → `#0017A5` | Campo de fondo (radial desde `--azul-600`) |
| `--azul-950` | `#00105A` | Tinta sobre amarillo, paneles |
| `--amarillo` | `#FFE900` | Bandas con grano, titulares destacados, etiquetas, CTA primario |
| `--rojo` | `#FF010E` | **Solo** para "Completamente impresentable" y el "&" de la marca |
| `--tinta-suave` / `--tinta-tenue` | `#D6E0FF` / `#A9BCFF` | Texto secundario. Los estados inactivos usan tinta azulada sólida, nunca opacidad (sobre azul, el amarillo atenuado se vuelve oliva) |

## Tipografía

- **Anybody Variable** (ancho 50–150): titulares cinéticos en mayúsculas. El ancho se anima en la tensión del debate.
- **Urbanist Variable**: lectura y controles.
- Escala fluida `--step--1` … `--step-5` (`clamp`).

## Materiales y firma

- **Franja superior y barra legal:** amarillo con el grano real del fondo del PPTX. La barra legal es fija; mide su altura con un ResizeObserver y la publica en `--legal-h`.
- **Etiquetas de opinión:** tiras amarillas con texto navy, ligeramente giradas.
- **Sello de veredicto:** SVG con máscara de grano. Cae con un golpe en la escena 5 y en el Tribunal.
- **Doodles de la marca:** textura de profundidad con parallax.
- **Comida:** siempre sobre el mismo azul, para que flote en la marca.

## Movimiento

- Entradas exponenciales, siempre desde un estado visible.
- Escenas fijadas (pin) con "beats" que el modo presentación recorre con las flechas.
- `prefers-reduced-motion`: sin pines ni scrub; contenido estático completo.

## Reglas

- No hay rótulos tipo *eyebrow* sobre los títulos.
- Los rótulos de honestidad ("conceptual", "simulado", "ninguna emisora contratada") van junto al lead, visibles en el primer viewport de su escena.
- La lata y los logos oficiales nunca se alteran ni se generan con IA.
