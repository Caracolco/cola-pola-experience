import { expect, test, type Page } from '@playwright/test';

/** Simula un consentimiento de edad ya otorgado (para pruebas que no evalúan el control de edad). */
async function adult(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('cp:age', JSON.stringify({ ok: true, at: Date.now() }));
  });
}

/** Recoge errores de consola, excepciones y peticiones propias fallidas. */
function watch(page: Page) {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(`console: ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('response', (r) => {
    const u = new URL(r.url());
    if (u.origin === new URL(page.url()).origin && r.status() >= 400) problems.push(`${r.status()} ${u.pathname}`);
  });
  return problems;
}

/** Recorre la página entera para disparar cargas diferidas y animaciones de scroll. */
async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.8);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
  });
}

test.describe('control de edad', () => {
  test('bloquea a menores y deja pasar a adultos', async ({ page }) => {
    const problems = watch(page);
    await page.goto('./');
    const gate = page.getByRole('dialog', { name: /fecha de nacimiento/i });
    await expect(gate).toBeVisible();
    await expect(page.locator('#contenido')).toHaveCount(0);

    await page.getByPlaceholder('DD').fill('01');
    await page.getByPlaceholder('MM').fill('01');
    await page.getByPlaceholder('AAAA').fill(String(new Date().getFullYear() - 15));
    await page.getByRole('button', { name: /entrar|continuar|confirmar/i }).click();
    await expect(page.getByRole('alert')).toContainText('mayores de 18');

    await page.evaluate(() => localStorage.removeItem('cp:age'));
    await page.reload();
    await page.getByPlaceholder('DD').fill('15');
    await page.getByPlaceholder('MM').fill('06');
    await page.getByPlaceholder('AAAA').fill('1990');
    await page.getByRole('button', { name: /entrar|continuar|confirmar/i }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('combinación perfecta');
    expect(problems).toEqual([]);
  });
});

test.describe('experiencia', () => {
  test.beforeEach(async ({ page }) => adult(page));

  test('las 9 secciones existen, avisos legales visibles y sin errores', async ({ page }) => {
    const problems = watch(page);
    await page.goto('./');
    for (const id of ['inicio', 'debate', 'concepto', 'convocatoria', 'programa', 'ciegas', 'tribunal', 'ecosistema', 'cierre']) {
      await expect(page.locator(`#${id}`), id).toHaveCount(1);
    }
    await expect(page.locator('.legal-bar')).toContainText('Ley 30 de 1986');
    await expect(page.locator('.legal-bar')).toContainText('Ley 124 de 1994');
    await scrollThrough(page);
    await expect(page.locator('#cierre')).toContainText('Una gran conversación');
    expect(problems).toEqual([]);
  });

  test('sin audio automático: ningún video ni sonido arranca solo', async ({ page }) => {
    await page.goto('./');
    await scrollThrough(page);
    const playing = await page.evaluate(() => [...document.querySelectorAll('video, audio')].filter((m) => !(m as HTMLMediaElement).paused).length);
    expect(playing).toBe(0);
    expect(await page.evaluate(() => localStorage.getItem('cp:sound'))).not.toBe('true');
  });

  test('el video de 45 s abre en diálogo con subtítulos y se puede cerrar', async ({ page }) => {
    await page.goto('./');
    await page.getByRole('button', { name: /video de 45 segundos/i }).first().click();
    const dlg = page.locator('dialog.videodlg[open]');
    await expect(dlg).toBeVisible();
    const video = dlg.locator('video');
    await expect(video.locator('source')).toHaveAttribute('src', /colapola-45s-(16x9|9x16)\.mp4$/);
    await expect(video.locator('track[kind="subtitles"], track[kind="captions"]')).toHaveCount(1);
    const src = await video.locator('source').getAttribute('src');
    const res = await page.request.get(new URL(src!, page.url()).toString());
    expect(res.status()).toBe(200);
    const vtt = await page.request.get(new URL((await video.locator('track').getAttribute('src'))!, page.url()).toString());
    expect(await vtt.text()).toContain('WEBVTT');
    const duration = await video.evaluate(
      (v: HTMLVideoElement) =>
        new Promise<number>((r) => (v.readyState >= 1 ? r(v.duration) : v.addEventListener('loadedmetadata', () => r(v.duration), { once: true }))),
    );
    expect(Math.abs(duration - 45)).toBeLessThan(0.15);
    // abrir el diálogo es la acción del visitante que inicia la reproducción; el audio nunca arranca solo al cargar
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog.videodlg[open]')).toHaveCount(0);
  });

  test('enlaces e imágenes propias responden 200', async ({ page }) => {
    await page.goto('./');
    await scrollThrough(page);
    const urls = await page.evaluate(() => {
      const out = new Set<string>();
      document.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((a) => {
        if (!a.href.startsWith('blob:') && !a.getAttribute('href')!.startsWith('#')) out.add(a.href);
      });
      document.querySelectorAll<HTMLImageElement>('img').forEach((i) => i.currentSrc && !i.currentSrc.startsWith('blob:') && out.add(i.currentSrc));
      // imágenes de CSS (máscara del brillo de la lata, fondos): un url() relativo mal resuelto da 404 en Pages
      document.querySelectorAll<HTMLElement>('*').forEach((el) => {
        const cs = getComputedStyle(el);
        for (const v of [cs.backgroundImage, cs.maskImage, cs.getPropertyValue('-webkit-mask-image')])
          for (const m of v.matchAll(/url\("?([^")]+)"?\)/g)) if (!m[1].startsWith('data:')) out.add(m[1]);
      });
      return [...out];
    });
    const origin = new URL(page.url()).origin;
    for (const u of urls.filter((u) => u.startsWith(origin))) {
      const r = await page.request.get(u);
      expect(r.status(), u).toBe(200);
      // el servidor local devuelve index.html (200) para rutas inexistentes: exigir el tipo correcto
      if (/\.(webp|png|jpg|avif)$/.test(new URL(u).pathname)) expect(r.headers()['content-type'], u).toMatch(/^image\//);
    }
    const broken = await page.evaluate(() =>
      [...document.querySelectorAll('img')].filter((i) => i.complete && i.currentSrc && i.naturalWidth === 0).map((i) => i.currentSrc),
    );
    expect(broken).toEqual([]);
  });
});

test.describe('Tribunal del Sabor', () => {
  test.beforeEach(async ({ page }) => adult(page));

  test('flujo completo: base, ingredientes, veredicto, resultados simulados y pieza', async ({ page }) => {
    const problems = watch(page);
    await page.goto('./#tribunal');
    const court = page.locator('#tribunal');
    await court.scrollIntoViewIfNeeded();

    await court.getByRole('radio', { name: /Hamburguesa/ }).click();
    await court.getByRole('button', { name: /Siguiente/ }).click();
    await court.getByRole('button', { name: /Huevo/ }).first().click();
    await court.getByRole('button', { name: /Maduro/ }).first().click();
    await expect(court.locator('.court__nick')).toContainText('Hamburguesa Criolla y Costeña');
    await court.getByRole('button', { name: /Siguiente/ }).click();
    await court.getByRole('button', { name: /Combinación perfecta/ }).click();
    await court.getByRole('button', { name: /Ver resultados/ }).click();

    await expect(court.locator('.court__demo-badge')).toContainText('simulados');
    await expect(court.locator('.court__local')).toContainText('1');
    await expect(court.locator('.court__share svg')).toBeVisible();

    await court.getByRole('button', { name: /Crear pieza 4:5/ }).click();
    const poster = court.locator('.court__poster img');
    await expect(poster).toBeVisible({ timeout: 20_000 });
    const size = await poster.evaluate((i: HTMLImageElement) => [i.naturalWidth, i.naturalHeight]);
    expect(size).toEqual([1080, 1350]);
    await expect(court.getByRole('link', { name: /Descargar/ })).toHaveAttribute('download', /tribunal-hamburguesa-post\.png/);
    expect(problems).toEqual([]);
  });

  test('una combinación compartida por URL se abre en otro dispositivo', async ({ page }) => {
    await page.goto('./?c=empanada:aji,limon&v=p#tribunal');
    const court = page.locator('#tribunal');
    await expect(court.locator('.court__nick')).toContainText('Empanada Picante y Ácida');
  });

  test('máximo 3 acompañamientos', async ({ page }) => {
    await page.goto('./#tribunal');
    const court = page.locator('#tribunal');
    await court.getByRole('radio', { name: /Arepa/ }).click();
    await court.getByRole('button', { name: /Siguiente/ }).click();
    const opts = court.locator('.court__opt--ing');
    for (let i = 0; i < 5; i++) await opts.nth(i).click();
    await expect(court.locator('.court__opt--ing[aria-pressed="true"]')).toHaveCount(3);
  });
});

test.describe('modo presentación y votación', () => {
  test.beforeEach(async ({ page }) => adult(page));

  test('teclado, capítulos, QR y reinicio', async ({ page, isMobile }) => {
    test.skip(isMobile, 'El modo presentación se valida en escritorio/TV');
    const problems = watch(page);
    await page.goto('./?modo=presentacion');
    await expect(page.locator('html')).toHaveClass(/is-presenting/);
    await expect(page.locator('.hud')).toBeVisible();

    await page.keyboard.press('7');
    await expect.poll(() => page.evaluate(() => Math.abs(document.getElementById('tribunal')!.getBoundingClientRect().top) < 40)).toBe(true);

    const y0 = await page.evaluate(() => scrollY);
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(y0);

    await page.keyboard.press('q');
    const room = page.locator('.room');
    await expect(room).toBeVisible();
    await expect(room.locator('.qr svg')).toHaveCount(2);
    await expect(room).toContainText(/local/i);
    await room.getByRole('button', { name: '+1 Perfecta' }).click();
    await expect(room.locator('.bar--p .bar__n')).toHaveText('1');

    await page.keyboard.press('Home');
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(5);
    expect(problems).toEqual([]);
  });

  test('pantalla de voto móvil (#votar) registra el voto localmente', async ({ page }) => {
    await page.goto('./?poll=empanada-aji#votar');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('¿Empanada con ají?');
    await page.getByRole('button', { name: /perfecta/i }).first().click();
    const t = await page.evaluate(() => JSON.parse(localStorage.getItem('cp:votes:v1') || '{}'));
    expect(t['empanada-aji'].perfecta).toBe(1);
    await expect(page.locator('body')).toContainText(/este (navegador|dispositivo)/i);
  });
});

test.describe('responsive', () => {
  test.beforeEach(async ({ page }) => adult(page));
  for (const width of [360, 414, 768, 1024, 1280, 1920, 2560]) {
    test(`sin desbordamiento horizontal a ${width}px`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'anchos fijados en el proyecto de escritorio');
      await page.setViewportSize({ width, height: width < 800 ? 800 : 1000 });
      await page.goto('./');
      await scrollThrough(page);
      const over = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const bad: string[] = [];
        document.querySelectorAll<HTMLElement>('main *').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.width && r.right > vw + 1 && getComputedStyle(el).position !== 'fixed' && !el.closest('.convoca__phones, .ticker, [aria-hidden="true"], .hud__chapters')) {
            bad.push(`${el.className || el.tagName} → ${Math.round(r.right)}`);
          }
        });
        return { scroll: document.documentElement.scrollWidth - vw, bad: bad.slice(0, 8) };
      });
      expect(over.scroll, JSON.stringify(over.bad)).toBeLessThanOrEqual(0);
    });
  }
});

test.describe('accesibilidad básica', () => {
  test.beforeEach(async ({ page }) => adult(page));

  test('movimiento reducido: contenido estático y legible', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    await expect(page.locator('.debate')).not.toHaveClass(/is-animated/);
    await expect(page.locator('.debate__item')).toHaveCount(8);
    await expect(page.locator('.debate__item').first()).toBeVisible();
  });

  test('salto al contenido y navegación con teclado', async ({ page, isMobile }) => {
    test.skip(isMobile, 'teclado físico');
    await page.goto('./');
    // esperar a que React monte la app antes de tabular (si no, el Tab cae sobre <body>)
    await expect(page.locator('a.skip-link').first()).toBeAttached();
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toHaveAttribute('href', '#contenido');
    const imgsWithoutAlt = await page.evaluate(() => [...document.querySelectorAll('img:not([alt])')].length);
    expect(imgsWithoutAlt).toBe(0);
    const unnamedButtons = await page.evaluate(() =>
      [...document.querySelectorAll('button')].filter(
        (b) => !(b.textContent || '').trim() && !b.getAttribute('aria-label') && !b.querySelector('img[alt]:not([alt=""])'),
      ).length,
    );
    expect(unnamedButtons).toBe(0);
  });
});
