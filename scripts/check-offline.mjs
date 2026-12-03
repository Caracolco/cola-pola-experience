// Verifica la demo de doble clic (file://): fuentes, imágenes y errores de consola.
// Uso: node scripts/build-offline.mjs && node scripts/check-offline.mjs <carpeta-capturas>
import { chromium } from 'playwright';
const url = 'file://' + new URL('../cola-pola-demo/index.html', import.meta.url).pathname;
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errs = [];
p.on('pageerror', (e) => errs.push('pageerror ' + e.message));
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto(url);
await p.waitForTimeout(1500);
await p.screenshot({ path: process.argv[2] + '/off-gate.png' });
await p.evaluate(() => localStorage.setItem('cp:age', JSON.stringify({ ok: true, at: Date.now() })));
await p.reload();
await p.waitForTimeout(2500);
await p.screenshot({ path: process.argv[2] + '/off-hero.png' });
const fonts = await p.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family));
await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.7) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } });
await p.waitForTimeout(800);
const broken = await p.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.currentSrc).map((i) => i.currentSrc).slice(0, 5));
await p.locator('#tribunal').scrollIntoViewIfNeeded();
await p.waitForTimeout(600);
await p.screenshot({ path: process.argv[2] + '/off-tribunal.png' });
console.log(JSON.stringify({ fonts: [...new Set(fonts)], broken, errs: errs.slice(0, 8) }, null, 1));
await b.close();
