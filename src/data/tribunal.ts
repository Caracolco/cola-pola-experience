// Datos y lógica pura de El Tribunal del Sabor.
// IMPORTANTE: los porcentajes que produce demoResults() son DATOS DE DEMOSTRACIÓN generados
// de forma determinística a partir de la combinación. No representan opiniones reales.

export type Verdict = 'perfecta' | 'impresentable';

export interface Ingredient {
  id: string;
  label: string;
  /** adjetivo para bautizar la combinación */
  adj: string;
}

export interface Base {
  id: string;
  label: string;
  article: 'La' | 'El' | 'Las';
  options: string[];
  /** afinidad clásica 0..1 por ingrediente (alimenta solo la simulación) */
  classic: Record<string, number>;
}

export const INGREDIENTS: Record<string, Ingredient> = {
  pina: { id: 'pina', label: 'Piña', adj: 'Tropical' },
  huevo: { id: 'huevo', label: 'Huevo', adj: 'Criolla' },
  aji: { id: 'aji', label: 'Ají', adj: 'Picante' },
  limon: { id: 'limon', label: 'Limón', adj: 'Ácida' },
  queso: { id: 'queso', label: 'Queso', adj: 'Quesuda' },
  papitas: { id: 'papitas', label: 'Papitas', adj: 'Crocante' },
  maduro: { id: 'maduro', label: 'Maduro', adj: 'Costeña' },
  bocadillo: { id: 'bocadillo', label: 'Bocadillo', adj: 'Veleña' },
  'salsa-rosada': { id: 'salsa-rosada', label: 'Salsa rosada', adj: 'Rosada' },
  guacamole: { id: 'guacamole', label: 'Guacamole', adj: 'Verde' },
  pan: { id: 'pan', label: 'Pan', adj: 'Panadera' },
  bunuelo: { id: 'bunuelo', label: 'Buñuelo', adj: 'Decembrina' },
  arequipe: { id: 'arequipe', label: 'Arequipe', adj: 'Golosa' },
  hogao: { id: 'hogao', label: 'Hogao', adj: 'Casera' },
  codorniz: { id: 'codorniz', label: 'Huevos de codorniz', adj: 'Callejera' },
  maiz: { id: 'maiz', label: 'Maíz tierno', adj: 'Campesina' },
  caramelo: { id: 'caramelo', label: 'Caramelo', adj: 'Dulce' },
  sal: { id: 'sal', label: 'Sal y mantequilla', adj: 'Salada' },
  mantequilla: { id: 'mantequilla', label: 'Mantequilla', adj: 'Cremosa' },
  chocolate: { id: 'chocolate', label: 'Chocolate caliente', adj: 'Santafereña' },
  tocineta: { id: 'tocineta', label: 'Tocineta', adj: 'Ahumada' },
  ensalada: { id: 'ensalada', label: 'Ensalada', adj: 'Fresca' },
};

export const BASES: Base[] = [
  { id: 'pizza', label: 'Pizza', article: 'La', options: ['pina', 'maduro', 'bocadillo', 'maiz', 'tocineta', 'huevo'], classic: { pina: 0.5, maduro: 0.42, bocadillo: 0.22, maiz: 0.66, tocineta: 0.84, huevo: 0.3 } },
  { id: 'hamburguesa', label: 'Hamburguesa', article: 'La', options: ['huevo', 'pina', 'maduro', 'papitas', 'tocineta', 'queso'], classic: { huevo: 0.58, pina: 0.4, maduro: 0.47, papitas: 0.64, tocineta: 0.9, queso: 0.93 } },
  { id: 'empanada', label: 'Empanada', article: 'La', options: ['aji', 'limon', 'salsa-rosada', 'guacamole', 'hogao', 'queso'], classic: { aji: 0.88, limon: 0.55, 'salsa-rosada': 0.4, guacamole: 0.62, hogao: 0.6, queso: 0.5 } },
  { id: 'perro', label: 'Perro caliente', article: 'El', options: ['papitas', 'codorniz', 'pina', 'queso', 'ensalada', 'salsa-rosada'], classic: { papitas: 0.86, codorniz: 0.7, pina: 0.62, queso: 0.84, ensalada: 0.56, 'salsa-rosada': 0.68 } },
  { id: 'chicharron', label: 'Chicharrón', article: 'El', options: ['limon', 'aji', 'guacamole', 'hogao', 'arequipe', 'bocadillo'], classic: { limon: 0.8, aji: 0.66, guacamole: 0.72, hogao: 0.5, arequipe: 0.1, bocadillo: 0.2 } },
  { id: 'crispetas', label: 'Crispetas', article: 'Las', options: ['caramelo', 'sal', 'mantequilla', 'queso', 'bocadillo', 'arequipe'], classic: { caramelo: 0.52, sal: 0.55, mantequilla: 0.74, queso: 0.46, bocadillo: 0.28, arequipe: 0.35 } },
  { id: 'tamal', label: 'Tamal', article: 'El', options: ['pan', 'chocolate', 'aji', 'huevo', 'queso', 'hogao'], classic: { pan: 0.54, chocolate: 0.86, aji: 0.6, huevo: 0.5, queso: 0.44, hogao: 0.38 } },
  { id: 'natilla', label: 'Natilla', article: 'La', options: ['bunuelo', 'queso', 'arequipe', 'bocadillo', 'chocolate', 'maduro'], classic: { bunuelo: 0.9, queso: 0.52, arequipe: 0.6, bocadillo: 0.5, chocolate: 0.46, maduro: 0.25 } },
  { id: 'arepa', label: 'Arepa', article: 'La', options: ['queso', 'mantequilla', 'huevo', 'hogao', 'aji', 'bocadillo'], classic: { queso: 0.92, mantequilla: 0.85, huevo: 0.78, hogao: 0.6, aji: 0.5, bocadillo: 0.46 } },
  { id: 'papas', label: 'Papas', article: 'Las', options: ['salsa-rosada', 'aji', 'hogao', 'queso', 'guacamole', 'limon'], classic: { 'salsa-rosada': 0.8, aji: 0.66, hogao: 0.56, queso: 0.7, guacamole: 0.52, limon: 0.4 } },
];

export const MAX_INGREDIENTS = 3;

export interface Combo {
  base: string;
  ingredients: string[];
}

export const getBase = (id: string) => BASES.find((b) => b.id === id);

export function comboKey(c: Combo): string {
  return `${c.base}:${[...c.ingredients].sort().join(',')}`;
}

export function comboTitle(c: Combo): string {
  const base = getBase(c.base);
  if (!base) return '';
  const names = c.ingredients.map((i) => INGREDIENTS[i]?.label.toLowerCase()).filter(Boolean);
  if (!names.length) return base.label;
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}`;
  return `${base.label} con ${list}`;
}

/** Nombre de "bautizo" divertido: Hamburguesa Criolla y Costeña. */
export function comboNickname(c: Combo): string {
  const base = getBase(c.base);
  if (!base) return '';
  const adjs = c.ingredients.map((i) => INGREDIENTS[i]?.adj).filter(Boolean) as string[];
  const agree = (a: string) => {
    if (base.article === 'El') return a.replace(/a$/, 'o');
    if (base.article === 'Las') return /[aeiouáéó]$/.test(a) ? `${a}s` : `${a}es`;
    return a;
  };
  const fixed = adjs.map(agree);
  if (!fixed.length) return `${base.label} ${agree('Clásica')}`;
  if (fixed.length === 1) return `${base.label} ${fixed[0]}`;
  return `${base.label} ${fixed.slice(0, -1).join(', ')} y ${fixed[fixed.length - 1]}`;
}

/** hash FNV-1a 32 bits — determinístico entre navegadores */
export function hash(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export interface DemoResult {
  perfecta: number; // 0..100
  impresentable: number;
  /** cuánto divide a la gente (0 = consenso, 100 = 50/50) */
  polemica: number;
  sample: number; // tamaño de muestra simulado
}

/** Resultado SIMULADO (datos de demostración). Nunca presentar como opinión real. */
export function demoResults(c: Combo): DemoResult {
  const base = getBase(c.base);
  const affinities = c.ingredients.map((i) => base?.classic[i] ?? 0.5);
  const mean = affinities.length ? affinities.reduce((a, b) => a + b, 0) / affinities.length : 0.82;
  // cada ingrediente extra vuelve la combinación más arriesgada
  const risk = Math.max(0, c.ingredients.length - 1) * 0.06;
  const h = hash(comboKey(c));
  const jitter = ((h % 1000) / 1000 - 0.5) * 0.12;
  const p = Math.min(0.96, Math.max(0.04, mean - risk + jitter));
  const perfecta = Math.round(p * 100);
  return {
    perfecta,
    impresentable: 100 - perfecta,
    polemica: Math.round(100 - Math.abs(perfecta - 50) * 2),
    sample: 400 + (h % 600),
  };
}

export const POLEMICAS: { id: string; combo: Combo; question: string }[] = [
  { id: 'pizza-pina', combo: { base: 'pizza', ingredients: ['pina'] }, question: '¿Pizza con piña?' },
  { id: 'hamburguesa-huevo', combo: { base: 'hamburguesa', ingredients: ['huevo'] }, question: '¿Hamburguesa con huevo?' },
  { id: 'empanada-aji', combo: { base: 'empanada', ingredients: ['aji'] }, question: '¿Empanada con ají?' },
  { id: 'chicharron-limon', combo: { base: 'chicharron', ingredients: ['limon'] }, question: '¿Chicharrón con limón?' },
  { id: 'crispetas-dulces', combo: { base: 'crispetas', ingredients: ['caramelo'] }, question: '¿Crispetas dulces?' },
];

// --- Compartir: la combinación viaja en la URL (no hay sincronización entre dispositivos) ---

export function encodeCombo(c: Combo, v?: Verdict | null): string {
  const p = new URLSearchParams();
  p.set('c', `${c.base}:${c.ingredients.join(',')}`);
  if (v) p.set('v', v === 'perfecta' ? 'p' : 'i');
  return p.toString();
}

export function decodeCombo(search: string): { combo: Combo; verdict: Verdict | null } | null {
  const p = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const raw = p.get('c');
  if (!raw) return null;
  const [baseId, list = ''] = raw.split(':');
  const base = getBase(baseId);
  if (!base) return null;
  const ingredients = list
    .split(',')
    .filter((i) => base.options.includes(i))
    .slice(0, MAX_INGREDIENTS);
  const vRaw = p.get('v');
  const verdict: Verdict | null = vRaw === 'p' ? 'perfecta' : vRaw === 'i' ? 'impresentable' : null;
  return { combo: { base: base.id, ingredients: Array.from(new Set(ingredients)) }, verdict };
}
