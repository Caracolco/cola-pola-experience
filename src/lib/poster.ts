// Genera la pieza gráfica personalizada del Tribunal del Sabor en <canvas> (100 % en el navegador).
import { comboNickname, comboTitle, type Combo, type Verdict } from '../data/tribunal';
import { alphaSources, img } from './assets';
import grainUrl from '../assets/grano-amarillo.webp';

export type PosterFormat = 'post' | 'story';

const cache = new Map<string, Promise<HTMLImageElement>>();
function loadImage(src: string): Promise<HTMLImageElement> {
  if (!cache.has(src)) {
    cache.set(
      src,
      new Promise((res, rej) => {
        const i = new Image();
        i.decoding = 'async';
        i.onload = () => res(i);
        i.onerror = () => rej(new Error(`No se pudo cargar ${src}`));
        i.src = src;
      }),
    );
  }
  return cache.get(src)!;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

function setFont(ctx: CanvasRenderingContext2D, weight: number, px: number, family: string, stretch?: CanvasFontStretch) {
  ctx.font = `${weight} ${px}px ${family}`;
  if ('fontStretch' in ctx) ctx.fontStretch = stretch ?? 'normal';
}

function drawStamp(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, verdict: Verdict) {
  const perfect = verdict === 'perfecta';
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((-12 * Math.PI) / 180);
  ctx.fillStyle = perfect ? '#FFE900' : '#FF010E';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = perfect ? '#00105A' : '#FFFFFF';
  ctx.lineWidth = r * 0.035;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = perfect ? '#00105A' : '#FFFFFF';
  // texto en círculo
  const ring = perfect ? 'COMBINACIÓN · PERFECTA · A NUESTRA MANERA · ' : 'COMPLETAMENTE · IMPRESENTABLE · SIN DISCUSIÓN · ';
  setFont(ctx, 800, r * 0.13, '"Anybody Variable", sans-serif', 'condensed');
  const chars = [...ring];
  chars.forEach((ch, i) => {
    ctx.save();
    ctx.rotate((i / chars.length) * Math.PI * 2);
    ctx.translate(0, -r * 0.7);
    ctx.textAlign = 'center';
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
  ctx.textAlign = 'center';
  setFont(ctx, 800, r * 0.14, '"Anybody Variable", sans-serif', 'condensed');
  ctx.fillText(perfect ? 'COMBINACIÓN' : 'COMPLETAMENTE', 0, -r * 0.06);
  setFont(ctx, 900, perfect ? r * 0.27 : r * 0.17, '"Anybody Variable", sans-serif', 'condensed');
  ctx.fillText(perfect ? 'PERFECTA' : 'IMPRESENTABLE', 0, r * 0.24);
  ctx.restore();
}

export async function renderPoster(combo: Combo, verdict: Verdict | null, format: PosterFormat = 'post'): Promise<Blob> {
  const W = 1080;
  const H = format === 'post' ? 1350 : 1920;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas no disponible');

  await document.fonts?.load('900 80px "Anybody Variable"').catch(() => undefined);
  await document.fonts?.load('700 40px "Urbanist Variable"').catch(() => undefined);

  const [grain, logo, base, ...ings] = await Promise.all([
    loadImage(grainUrl),
    loadImage(img('brand/logo-colapola-320.webp')),
    loadImage(alphaSources(`base-${combo.base}`).src),
    ...combo.ingredients.map((i) => loadImage(alphaSources(`ing-${i}`).src)),
  ]);

  // fondo azul radial de la marca
  const g = ctx.createRadialGradient(W / 2, H * 0.42, 60, W / 2, H * 0.42, H * 0.8);
  g.addColorStop(0, '#0052D2');
  g.addColorStop(0.5, '#0237C1');
  g.addColorStop(1, '#0017A5');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // bandas amarillas con el grano real
  const band = (y: number, h: number) => {
    ctx.fillStyle = '#FFE900';
    ctx.fillRect(0, y, W, h);
    ctx.globalAlpha = 0.9;
    for (let x = 0; x < W; x += grain.width * (h / grain.height)) ctx.drawImage(grain, x, y, grain.width * (h / grain.height), h);
    ctx.globalAlpha = 1;
  };
  band(0, 46);
  band(H - 120, 120);

  // logo
  const lw = 230;
  ctx.drawImage(logo, 64, 86, lw, (logo.height / logo.width) * lw);
  ctx.fillStyle = '#FFFFFF';
  setFont(ctx, 700, 26, '"Urbanist Variable", sans-serif');
  ctx.textAlign = 'right';
  ctx.fillText('EL TRIBUNAL DEL SABOR', W - 64, 130);
  ctx.fillStyle = '#D6E0FF';
  setFont(ctx, 600, 22, '"Urbanist Variable", sans-serif');
  ctx.fillText('Pieza de demostración · propuesta conceptual', W - 64, 164);
  ctx.textAlign = 'left';

  // composición del plato
  const cy = format === 'post' ? 640 : 860;
  const bw = 620;
  const bh = (base.height / base.width) * bw;
  const scale = Math.min(1, 560 / bh);
  ctx.save();
  ctx.shadowColor = 'rgba(0,8,60,0.55)';
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 30;
  ctx.drawImage(base, W / 2 - (bw * scale) / 2, cy - (bh * scale) / 2, bw * scale, bh * scale);
  const slots = [
    [W / 2 + 270, cy - 200, 280, 12],
    [W / 2 - 300, cy + 150, 260, -10],
    [W / 2 + 250, cy + 210, 240, 8],
  ];
  ings.forEach((im, i) => {
    const [x, y, w, rot] = slots[i];
    const h = (im.height / im.width) * w;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.drawImage(im, -w / 2, -h / 2, w, h);
    ctx.restore();
  });
  ctx.restore();

  // título
  const nick = comboNickname(combo).toUpperCase();
  ctx.fillStyle = '#FFE900';
  setFont(ctx, 900, 96, '"Anybody Variable", sans-serif', 'condensed');
  const titleTop = format === 'post' ? 1000 : 1320;
  const lines = wrap(ctx, nick, W - 128).slice(0, 2);
  lines.forEach((l, i) => ctx.fillText(l, 64, titleTop + i * 92));
  ctx.fillStyle = '#FFFFFF';
  setFont(ctx, 700, 36, '"Urbanist Variable", sans-serif');
  ctx.fillText(comboTitle(combo), 64, titleTop + lines.length * 92 + 12);

  if (verdict) drawStamp(ctx, W - 210, format === 'post' ? 400 : 560, 150, verdict);

  // pie legal
  ctx.fillStyle = '#00105A';
  setFont(ctx, 700, 22, '"Urbanist Variable", sans-serif');
  ctx.fillText('La combinación perfecta, a nuestra manera · Cola & Pola × PRISA Media', 64, H - 76);
  setFont(ctx, 600, 17, '"Urbanist Variable", sans-serif');
  ctx.fillText('El exceso de alcohol es perjudicial para la salud. Ley 30 de 1986. Prohíbase el expendio de bebidas embriagantes', 64, H - 46);
  ctx.fillText('a menores de edad. Ley 124 de 1994. Solo para mayores de 18 años.', 64, H - 22);

  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('No se pudo generar la imagen'))), 'image/png'));
}
