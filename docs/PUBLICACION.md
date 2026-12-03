# Publicación y confidencialidad

## Estado actual

**Publicación autorizada** expresamente por el responsable del proyecto el 3 de diciembre de 2026. Se eligió repositorio público con GitHub Pages:

- **URL publicada y verificada:** https://caracolco.github.io/cola-pola-experience/. Las 29 pruebas e2e pasaron contra el sitio publicado, en escritorio y móvil.
- QR imprimibles en `docs/qr/`: sitio, modo presentación, votar y Tribunal.
- El sitio mantiene `noindex` y `robots.txt` con `Disallow: /`: no aparece en buscadores, pero cualquiera con el enlace puede verlo.
- `deploy-pages.yml` despliega en cada push a `main` y también se puede lanzar a mano.

El dueño del repositorio ya hizo los dos ajustes que solo él puede hacer:

1. *Settings → Danger Zone → Change visibility → Public*.
2. *Settings → Pages → Source: GitHub Actions*.

## Punto de partida

La propuesta original de PRISA Media Colombia incluye una cláusula expresa de propiedad y confidencialidad. Por eso:

1. El repositorio se crea **privado**.
2. **No se ha publicado nada.** No hay sitio de Pages, enlaces públicos ni artefactos compartidos fuera del repositorio.
3. El workflow `deploy-pages.yml` solo se ejecuta a mano y exige escribir `PUBLICAR` como confirmación de que existe autorización.

## ¿GitHub Pages con acceso restringido?

| Plan de GitHub | Pages desde repositorio privado | ¿Acceso restringido? |
|---|---|---|
| Free | No (solo repositorios públicos) | — |
| Pro / Team | Sí | **No: el sitio es público** aunque el repositorio sea privado |
| Enterprise Cloud | Sí | **Sí**, con visibilidad privada de Pages: solo personas con acceso de lectura al repositorio |

Conclusión: salvo que la organización tenga **GitHub Enterprise Cloud**, GitHub Pages **no protege** el contenido. Tampoco son protección efectiva:

- una URL difícil de adivinar;
- una contraseña implementada en JavaScript, porque el contenido viaja igual al navegador.

Por eso este proyecto no implementa ninguna de las dos.

## Entornos de demostración protegidos (sin publicar)

Las opciones van de menor a mayor esfuerzo. Ninguna se ha activado.

1. **Demo local (lista hoy, sin costo ni servicios externos).** En el equipo del presentador:

   ```bash
   npm ci
   npm run build
   npm run preview
   ```

   Luego abrir `http://localhost:4173/?modo=presentacion`. Funciona sin internet.
2. **Paquete privado vía GitHub Actions.** El CI sube `dist/` como artefacto descargable solo por quienes tienen acceso al repositorio privado, y se sirve localmente. No es un sitio web y no hay enlace público.
3. **GitHub Enterprise Cloud con Pages privado**, si PRISA ya cuenta con ese plan. Habilitar la visibilidad privada en *Settings → Pages* antes de ejecutar el workflow.
4. **Cloudflare Pages + Cloudflare Access** (Zero Trust, con acceso por correo con código de un solo uso). Hoy tiene un plan gratuito para equipos pequeños. Requiere crear una cuenta y **tu aprobación expresa**; no se ha creado nada.

## Cuando haya autorización

1. Confirmar por escrito que la divulgación está autorizada y con qué alcance.
2. Elegir la opción 3 o 4 si debe seguir restringido, o Pages normal si puede ser público.
3. En el repositorio, ir a *Settings → Pages → Source: GitHub Actions*.
4. Abrir *Actions → Deploy GitHub Pages*, pulsar *Run workflow* y escribir `PUBLICAR`.
5. Verificar la URL resultante:
   - recorrido completo;
   - video;
   - Tribunal;
   - `?modo=presentacion`;
   - `#votar`.
6. Generar los QR imprimibles con la URL real:

   ```bash
   npm run qr -- https://<usuario>.github.io/cola-pola-experience/
   ```

El QR que se ve en pantalla, en el modo presentación y en el Tribunal, siempre se construye con la URL real desde la que se está sirviendo el sitio. Si se sirve desde `localhost`, el QR apunta a `localhost`, y la interfaz advierte que otros dispositivos no podrán abrirlo.
