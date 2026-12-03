#!/usr/bin/env node
// QR imprimible de la URL REAL del micrositio (no inventa URLs).
// Uso: npm run qr -- https://<usuario>.github.io/cola-pola-experience/
// Escribe docs/qr/qr-sitio.svg, qr-sitio.png, qr-presentacion.* y qr-votar.*
import QRCode from 'qrcode';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const url = process.argv[2];
if (!url || !/^https?:\/\//.test(url)) {
  console.error('Indica la URL publicada y verificada, p. ej.: npm run qr -- https://usuario.github.io/cola-pola-experience/');
  process.exit(1);
}
const base = url.endsWith('/') ? url : `${url}/`;
const OUT = join(new URL('..', import.meta.url).pathname, 'docs', 'qr');
mkdirSync(OUT, { recursive: true });

const targets = {
  'qr-sitio': base,
  'qr-presentacion': `${base}?modo=presentacion`,
  'qr-votar': `${base}?poll=pizza-pina#votar`,
  'qr-tribunal': `${base}#tribunal`,
};
const opts = { errorCorrectionLevel: 'M', margin: 2, color: { dark: '#00105A', light: '#FFFFFF' } };
for (const [name, value] of Object.entries(targets)) {
  writeFileSync(join(OUT, `${name}.svg`), await QRCode.toString(value, { ...opts, type: 'svg' }));
  await QRCode.toFile(join(OUT, `${name}.png`), value, { ...opts, width: 1200 });
  console.log(`${name}: ${value}`);
}
