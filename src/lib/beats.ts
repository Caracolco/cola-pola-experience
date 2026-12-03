// Registro de "beats" por capítulo: posiciones de scroll que el modo presentación recorre
// con flechas/clicker. Las escenas fijadas (pin) registran varias posiciones internas.
import type { ChapterId } from '../data/content';
import { CHAPTERS } from '../data/content';
import { ScrollTrigger } from './motion';

type Resolver = () => number[];
const registry = new Map<ChapterId, Resolver>();

export function registerBeats(id: ChapterId, resolver: Resolver) {
  registry.set(id, resolver);
  return () => {
    if (registry.get(id) === resolver) registry.delete(id);
  };
}

function chapterTop(id: ChapterId): number {
  const el = document.getElementById(id);
  if (!el) return 0;
  // con pin, GSAP envuelve la sección en un pin-spacer: medimos el contenedor externo
  const host = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
  return Math.round(host.getBoundingClientRect().top + window.scrollY);
}

export interface Beat {
  chapter: ChapterId;
  index: number;
  top: number;
}

export function allBeats(): Beat[] {
  const out: Beat[] = [];
  for (const c of CHAPTERS) {
    const r = registry.get(c.id);
    const tops = r ? r() : [chapterTop(c.id)];
    tops.forEach((top, index) => out.push({ chapter: c.id, index, top: Math.max(0, Math.round(top)) }));
  }
  return out.sort((a, b) => a.top - b.top);
}

export function currentBeatIndex(beats: Beat[]): number {
  const y = window.scrollY + 4;
  let idx = 0;
  beats.forEach((b, i) => {
    if (b.top <= y) idx = i;
  });
  return idx;
}

// Navegación pendiente: si GSAP recalcula los pines (refresh) o cambia el layout mientras nos
// desplazamos, el destino se vuelve a calcular y se aplica de nuevo.
let pending: { recompute: () => number | undefined; until: number } | null = null;
let listening = false;

function settle() {
  if (!pending) return;
  if (performance.now() > pending.until) {
    pending = null;
    return;
  }
  const t = pending.recompute();
  if (t == null) return;
  if (Math.abs(window.scrollY - t) > 4) window.scrollTo({ top: t, behavior: 'auto' });
  else pending = null;
}

/** Desplaza hasta una posición; con `recompute`, corrige el destino si el layout cambia en el camino. */
export function scrollToY(top: number, recompute?: () => number | undefined) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  if (!recompute) return;
  pending = { recompute, until: performance.now() + 4000 };
  if (!listening) {
    listening = true;
    ScrollTrigger.addEventListener('refresh', settle);
    if ('onscrollend' in window) window.addEventListener('scrollend', settle);
  }
  setTimeout(settle, 1400);
}

export function goToChapter(id: ChapterId) {
  const find = () => allBeats().find((x) => x.chapter === id)?.top;
  const top = find();
  if (top != null) scrollToY(top, find);
}
