import manifest from '../data/image-manifest.json';

type Entry = { kind: string; widths: number[]; w: number; h: number };
const M = manifest as Record<string, Entry>;
const BASE = import.meta.env.BASE_URL; // './' en producción: rutas relativas para GitHub Pages

export const img = (path: string) => `${BASE}img/${path}`;
export const media = (path: string) => `${BASE}media/${path}`;

export function entry(id: string): Entry {
  const e = M[id];
  if (!e) throw new Error(`Recurso no encontrado: ${id}`);
  return e;
}

/** srcset para fotos (avif + webp) */
export function photoSources(id: string) {
  const e = entry(id);
  const set = (ext: string) => e.widths.map((w) => `${img(`foto/${id}-${w}.${ext}`)} ${w}w`).join(', ');
  return {
    avif: set('avif'),
    webp: set('webp'),
    fallback: img(`foto/${id}-${e.widths[Math.min(1, e.widths.length - 1)]}.webp`),
    w: e.w,
    h: e.h,
  };
}

/** srcset para recursos con alfa (recortes, marca, doodles) en webp */
export function alphaSources(id: string) {
  const e = entry(id);
  const dir = e.kind;
  return {
    srcSet: e.widths.map((w) => `${img(`${dir}/${id}-${w}.webp`)} ${w}w`).join(', '),
    src: img(`${dir}/${id}-${e.widths[e.widths.length - 1]}.webp`),
    small: img(`${dir}/${id}-${e.widths[0]}.webp`),
    w: e.w,
    h: e.h,
  };
}
