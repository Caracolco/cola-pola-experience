import { describe, expect, it } from 'vitest';
import {
  BASES,
  INGREDIENTS,
  MAX_INGREDIENTS,
  POLEMICAS,
  comboKey,
  comboNickname,
  comboTitle,
  decodeCombo,
  demoResults,
  encodeCombo,
  hash,
} from './tribunal';

describe('datos del Tribunal', () => {
  it('cada base solo ofrece ingredientes definidos y con afinidad', () => {
    for (const b of BASES) {
      expect(b.options.length).toBeGreaterThanOrEqual(MAX_INGREDIENTS);
      for (const o of b.options) {
        expect(INGREDIENTS[o], `${b.id} → ${o}`).toBeDefined();
        expect(b.classic[o], `${b.id} sin afinidad para ${o}`).toBeTypeOf('number');
      }
    }
  });

  it('las polémicas usan combinaciones válidas', () => {
    for (const p of POLEMICAS) {
      const base = BASES.find((b) => b.id === p.combo.base);
      expect(base).toBeDefined();
      for (const i of p.combo.ingredients) expect(base!.options).toContain(i);
    }
  });
});

describe('nombres de combinación', () => {
  it('título legible con conjunción', () => {
    expect(comboTitle({ base: 'hamburguesa', ingredients: ['huevo', 'maduro', 'tocineta'] })).toBe(
      'Hamburguesa con huevo, maduro y tocineta',
    );
    expect(comboTitle({ base: 'pizza', ingredients: [] })).toBe('Pizza');
  });

  it('bautizo con concordancia de género y número', () => {
    expect(comboNickname({ base: 'hamburguesa', ingredients: ['huevo', 'maduro'] })).toBe('Hamburguesa Criolla y Costeña');
    expect(comboNickname({ base: 'chicharron', ingredients: ['limon'] })).toBe('Chicharrón Ácido');
    expect(comboNickname({ base: 'papas', ingredients: ['salsa-rosada', 'aji'] })).toBe('Papas Rosadas y Picantes');
    expect(comboNickname({ base: 'crispetas', ingredients: ['caramelo'] })).toBe('Crispetas Dulces');
    expect(comboNickname({ base: 'perro', ingredients: [] })).toBe('Perro caliente Clásico');
  });

  it('la clave no depende del orden de los ingredientes', () => {
    expect(comboKey({ base: 'pizza', ingredients: ['pina', 'maiz'] })).toBe(comboKey({ base: 'pizza', ingredients: ['maiz', 'pina'] }));
  });
});

describe('resultados de demostración (simulados)', () => {
  it('son determinísticos y suman 100', () => {
    for (const b of BASES) {
      const c = { base: b.id, ingredients: b.options.slice(0, 2) };
      const r1 = demoResults(c);
      const r2 = demoResults(c);
      expect(r1).toEqual(r2);
      expect(r1.perfecta + r1.impresentable).toBe(100);
      expect(r1.perfecta).toBeGreaterThanOrEqual(4);
      expect(r1.perfecta).toBeLessThanOrEqual(96);
      expect(r1.polemica).toBeGreaterThanOrEqual(0);
      expect(r1.polemica).toBeLessThanOrEqual(100);
    }
  });

  it('hash FNV-1a estable', () => {
    expect(hash('')).toBe(0x811c9dc5);
    expect(hash('pizza:pina')).toBe(hash('pizza:pina'));
    expect(hash('a')).not.toBe(hash('b'));
  });
});

describe('compartir por URL', () => {
  it('ida y vuelta', () => {
    const q = encodeCombo({ base: 'empanada', ingredients: ['aji', 'limon'] }, 'perfecta');
    expect(decodeCombo(q)).toEqual({ combo: { base: 'empanada', ingredients: ['aji', 'limon'] }, verdict: 'perfecta' });
    expect(decodeCombo(`?${encodeCombo({ base: 'pizza', ingredients: ['pina'] }, 'impresentable')}`)?.verdict).toBe('impresentable');
  });

  it('descarta datos manipulados', () => {
    expect(decodeCombo('c=veneno:pina')).toBeNull();
    expect(decodeCombo('')).toBeNull();
    const r = decodeCombo('c=pizza:pina,pina,<script>,huevo,maiz,tocineta&v=x');
    expect(r?.combo.ingredients).toEqual(['pina', 'huevo']);
    expect(r?.verdict).toBeNull();
  });
});
