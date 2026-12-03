#!/usr/bin/env node
// Optimiza los recursos (PPTX + generados) a AVIF/WebP responsivos en public/img.
// Uso: npm run assets
import sharp from 'sharp';
import { mkdirSync, readdirSync, existsSync, writeFileSync, readFileSync } from 'node:fs';
import { join, basename, extname } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const OUT = join(ROOT, 'public', 'img');
const MANIFEST = join(ROOT, 'src', 'data', 'image-manifest.json');
// ONLY=cut regenera solo los recortes y conserva el resto del manifiesto
const ONLY = process.env.ONLY;
const manifest = ONLY && existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {};
const ensure = (d) => mkdirSync(d, { recursive: true });

async function photo(src, id, widths = [480, 960, 1344]) {
  ensure(join(OUT, 'foto'));
  const meta = await sharp(src).metadata();
  const ws = widths.filter((w) => w <= meta.width);
  if (!ws.length) ws.push(meta.width); // nunca ampliamos: si el original es menor, se entrega a su tamaño
  for (const w of ws) {
    const base = sharp(src).resize({ width: w });
    await base.clone().avif({ quality: 52, effort: 6 }).toFile(join(OUT, 'foto', `${id}-${w}.avif`));
    await base.clone().webp({ quality: 74, effort: 6 }).toFile(join(OUT, 'foto', `${id}-${w}.webp`));
  }
  manifest[id] = { kind: 'photo', widths: ws, w: meta.width, h: meta.height };
}

async function alpha(src, dir, id, widths) {
  ensure(join(OUT, dir));
  const meta = await sharp(src).metadata();
  const ws = widths.filter((w) => w <= meta.width * 1.01);
  if (!ws.length) ws.push(meta.width);
  // si se pidió un ancho mayor que el original, entregamos el ancho nativo (sin ampliar)
  const top = ws[ws.length - 1];
  if (widths.some((w) => w > meta.width) && meta.width > top * 1.15) ws.push(meta.width);
  for (const w of ws) {
    await sharp(src).resize({ width: Math.min(w, meta.width) }).webp({ quality: 82, alphaQuality: 90, effort: 6 })
      .toFile(join(OUT, dir, `${id}-${w}.webp`));
  }
  manifest[id] = { kind: dir, widths: ws, w: meta.width, h: meta.height };
}

const gen = join(ROOT, 'assets', 'generated');
if (!ONLY) for (const f of readdirSync(join(gen, 'raw')).filter((f) => f.startsWith('hero-'))) {
  await photo(join(gen, 'raw', f), basename(f, extname(f)));
}
for (const f of readdirSync(join(gen, 'cutouts'))) {
  const id = basename(f, extname(f));
  // las bases y la campana se muestran grandes (plato del Tribunal, prueba a ciegas): añadimos 900 px para pantallas 2x
  const big = id.startsWith('base-') || id === 'cloche';
  await alpha(join(gen, 'cutouts', f), 'cut', id, big ? [256, 512, 900] : [256, 512]);
}

if (ONLY) {
  writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
  console.log('ok (parcial)', Object.keys(manifest).length, 'recursos');
  process.exit(0);
}
// Recursos de marca del PPTX (escalados x4 cuando existen)
const up = join(ROOT, 'assets', 'upscaled');
const srcDir = join(ROOT, 'assets', 'source');
const brand = (n) => (existsSync(join(up, n)) ? join(up, n) : join(srcDir, n));
await alpha(brand('lata-colapola.png'), 'brand', 'lata', [480, 900, 1328]);
await alpha(brand('logo-colapola.png'), 'brand', 'logo-colapola', [320, 824]);
await alpha(join(srcDir, 'logo-prisa-media-blanco.png'), 'brand', 'logo-prisa-blanco', [480, 1200]);
await alpha(brand('logo-prisa-media-color.png'), 'brand', 'logo-prisa-color', [480, 1200]);
await alpha(brand('logo-los40.png'), 'brand', 'logo-los40', [472]);
await alpha(brand('logo-radioacktiva.png'), 'brand', 'logo-radioacktiva', [668]);
await alpha(brand('logo-tropicana.png'), 'brand', 'logo-tropicana', [732]);
for (const d of ['papas', 'hamburguesa', 'pollo', 'perro', 'taco', 'pizza']) {
  await alpha(brand(`doodle-${d}.png`), 'doodle', `doodle-${d}`, [400, 800]);
}
// Fotos de la propuesta original
await photo(join(srcDir, 'foto-amigas-comiendo.png'), 'pptx-amigas', [480, 981]);
await photo(join(srcDir, 'foto-celular.png'), 'pptx-celular', [437]);
for (const i of [1, 2, 3]) await photo(join(srcDir, `foto-cabina-talento-${i}.png`), `pptx-cabina-${i}`, [440]);

// Textura granulada amarilla real (banda inferior del fondo del PPTX)
ensure(join(OUT, 'brand'));
await sharp(join(srcDir, 'fondo-azul-franjas.jpg')).extract({ left: 0, top: 668, width: 1280, height: 50 })
  .webp({ quality: 80 }).toFile(join(ROOT, 'src', 'assets', 'grano-amarillo.webp'));
// Poster del video de referencia (PPTX)
// fotograma t=6 s del video (más nítido que la miniatura del PPTX)
await sharp(join(srcDir, 'poster-video-referencia-t6.png')).resize({ width: 540 }).webp({ quality: 74 })
  .toFile(join(OUT, 'brand', 'poster-referencia.webp'));
// Imagen social / favicon
await sharp(brand('logo-colapola.png')).resize(192, 192, { fit: 'contain', background: '#0237C1' }).png()
  .toFile(join(ROOT, 'public', 'icon-192.png'));
await sharp(brand('logo-colapola.png')).resize(32, 32, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png()
  .toFile(join(ROOT, 'public', 'favicon.png'));

writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
console.log('ok', Object.keys(manifest).length, 'recursos');
