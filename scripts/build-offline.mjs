#!/usr/bin/env node
// Paquete de demo que se abre con doble clic (file://), sin servidor ni instalaciones.
// Los navegadores no cargan módulos JS ni fuentes desde file:// como archivos sueltos,
// así que el JS, el CSS, las fuentes y el grano se incrustan en index.html.
// Imágenes y video siguen como archivos al lado (sí cargan desde file://).
// Uso: npm run build && node scripts/build-offline.mjs [carpeta-salida]
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = join(ROOT, 'dist');
const OUT = process.argv[2] || join(ROOT, 'cola-pola-demo');
const ASSETS = join(DIST, 'assets');
if (!existsSync(join(DIST, 'index.html'))) throw new Error('Falta dist/: ejecuta npm run build');

const MIME = { woff2: 'font/woff2', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', jpg: 'image/jpeg' };
const dataUri = (file) => `data:${MIME[file.split('.').pop()] || 'application/octet-stream'};base64,${readFileSync(join(ASSETS, file)).toString('base64')}`;
const files = readdirSync(ASSETS);

let html = readFileSync(join(DIST, 'index.html'), 'utf8');
const css = files.find((f) => f.endsWith('.css'));
const js = files.find((f) => f.endsWith('.js'));

// CSS: url(./archivo) -> data URI
const cssText = readFileSync(join(ASSETS, css), 'utf8').replace(/url\(\.\/([^)]+)\)/g, (m, f) => (files.includes(f) ? `url(${dataUri(f)})` : m));
// JS: new URL(`archivo`, import.meta.url).href -> "data:..."
const jsText = readFileSync(join(ASSETS, js), 'utf8')
  .replace(/new URL\(`([^`]+)`,import\.meta\.url\)\.href/g, (m, f) => (files.includes(f) ? JSON.stringify(dataUri(f)) : m))
  .replace(/<\/script/gi, '<\\/script');
if (/import\.meta\.url/.test(jsText)) console.warn('Aviso: queda un import.meta.url sin incrustar');

html = html
  // el barrido de luz usa una máscara CSS que el navegador no carga desde file://: se omite en esta versión
  .replace(/<link rel="stylesheet"[^>]*href="\.\/assets\/[^"]+\.css">/, () => `<style>${cssText}</style><style>.intro__shine{display:none}</style>`)
  .replace(/<script type="module" crossorigin src="\.\/assets\/[^"]+\.js"><\/script>/, () => `<script type="module">${jsText}</script>`);
if (html.includes('./assets/')) throw new Error('Quedó una referencia a ./assets/ sin incrustar');

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'index.html'), html);
for (const f of ['img', 'media', 'favicon.png', 'icon-192.png']) cpSync(join(DIST, f), join(OUT, f), { recursive: true });
writeFileSync(
  join(OUT, 'LEEME.txt'),
  `COLA & POLA x PRISA MEDIA - DEMO LOCAL (CONFIDENCIAL)

Cómo abrirla:
1. Descomprime el ZIP completo (no abras index.html desde dentro del ZIP).
   - Windows: clic derecho sobre el ZIP > "Extraer todo..." > "Extraer".
   - Mac: doble clic sobre el ZIP.
2. Entra a la carpeta y haz doble clic en "index.html".
   Se abre en tu navegador (Chrome o Edge recomendados). No necesita internet.
3. Modo presentación: dentro del sitio, botón "Modo presentación" (o tecla F para pantalla completa).

Limitaciones al abrirla como archivo:
- La pieza descargable del Tribunal y los subtítulos del video requieren un servidor local.
- Los QR no abren en otros dispositivos.
Para tenerlo todo, con Node.js instalado: en esta carpeta, ejecutar "npx serve ." y abrir http://localhost:3000/

Material confidencial de PRISA Media Colombia. No compartir sin autorización.
`,
);
console.log('ok', OUT, `${(html.length / 1e6).toFixed(1)} MB index.html`);
