#!/usr/bin/env node
// Capturas de cada sección (escritorio, móvil y TV) para la auditoría visual.
// Uso: npm run build && npm run preview & node scripts/screenshots.mjs [url] [carpeta]
import { chromium, devices } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.argv[2] || 'http://localhost:4173/';
const OUT = process.argv[3] || 'docs/screenshots';
const SCALE = Number(process.env.SHOT_SCALE || 1);
mkdirSync(OUT, { recursive: true });

const SECTIONS = ['inicio', 'debate', 'concepto', 'convocatoria', 'programa', 'ciegas', 'tribunal', 'ecosistema', 'cierre'];
const PROFILES = [
  { name: 'desktop', ctx: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: SCALE } },
  { name: 'mobile', ctx: { ...devices['iPhone 13'] } },
  { name: 'tv', ctx: { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 }, search: '?modo=presentacion' },
];

const browser = await chromium.launch();
for (const p of PROFILES) {
  if (process.env.ONLY && !process.env.ONLY.split(',').includes(p.name)) continue;
  const ctx = await browser.newContext({ ...p.ctx, locale: 'es-CO' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  // control de edad (captura sin consentimiento)
  await page.goto(BASE + (p.search || ''));
  await page.waitForTimeout(600);
  await page.screenshot({ path: join(OUT, `${p.name}-00-control-edad.png`) });

  await page.evaluate(() => localStorage.setItem('cp:age', JSON.stringify({ ok: true, at: Date.now() })));
  await page.reload();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2600);
  // recorrido completo para cargar imágenes diferidas
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.7) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(900);

  for (const [i, id] of SECTIONS.entries()) {
    const shots = id === 'debate' || id === 'concepto' || id === 'programa' ? [0, 0.45, 0.92] : [0];
    for (const [k, frac] of shots.entries()) {
      await page.evaluate(
        ({ id, frac }) => {
          const el = document.getElementById(id);
          if (!el) return;
          const spacer = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
          const top = spacer.getBoundingClientRect().top + scrollY;
          const span = Math.max(0, spacer.offsetHeight - innerHeight);
          scrollTo(0, top + span * frac);
        },
        { id, frac },
      );
      await page.waitForTimeout(1500);
      const n = String(i + 1).padStart(2, '0');
      await page.screenshot({ path: join(OUT, `${p.name}-${n}-${id}${shots.length > 1 ? `-${k + 1}` : ''}.png`) });
    }
  }

  if (p.name !== 'tv') {
    // Tribunal: resultados y pieza
    await page.goto(BASE + '?c=hamburguesa:huevo,maduro&v=p#tribunal');
    await page.waitForTimeout(1800);
    const court = page.locator('#tribunal');
    const res = court.getByRole('button', { name: /Resultados y pieza/ });
    if (await res.count()) await res.first().click().catch(() => {});
    await page.waitForTimeout(500);
    const make = court.getByRole('button', { name: /Crear pieza 4:5/ });
    if (await make.count()) {
      await make.click();
      await court.locator('.court__poster img').waitFor({ timeout: 15000 }).catch(() => {});
    }
    await court.locator('.court__panel').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await page.screenshot({ path: join(OUT, `${p.name}-10-tribunal-resultados.png`) });

    await page.goto(BASE + '?poll=pizza-pina#votar');
    await page.waitForTimeout(1200);
    await page.screenshot({ path: join(OUT, `${p.name}-11-votar.png`) });
  } else {
    await page.keyboard.press('q');
    await page.waitForTimeout(800);
    await page.screenshot({ path: join(OUT, `${p.name}-10-sala-votacion.png`) });
    await page.keyboard.press('q');
    await page.keyboard.press('v');
    await page.waitForTimeout(1500);
    await page.screenshot({ path: join(OUT, `${p.name}-11-video.png`) });
  }
  console.log(p.name, errors.length ? `ERRORES: ${errors.join(' | ')}` : 'sin errores');
  await ctx.close();
}
await browser.close();
