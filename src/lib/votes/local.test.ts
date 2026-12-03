import { beforeEach, describe, expect, it } from 'vitest';
import { createLocalTransport } from './local';

describe('votación local', () => {
  beforeEach(() => localStorage.clear());

  it('suma votos, persiste y se declara local (sin simular sincronización)', async () => {
    const t = createLocalTransport();
    expect(t.mode).toBe('local');
    expect(t.label.toLowerCase()).toContain('local');
    const seen: number[] = [];
    const off = t.subscribe((s) => seen.push(s['pizza-pina']?.perfecta ?? 0));
    await t.vote('pizza-pina', 'perfecta');
    await t.vote('pizza-pina', 'perfecta');
    await t.vote('pizza-pina', 'impresentable');
    expect(t.snapshot()['pizza-pina']).toEqual({ perfecta: 2, impresentable: 1 });
    expect(seen.at(-1)).toBe(2);
    expect(JSON.parse(localStorage.getItem('cp:votes:v1')!)['pizza-pina'].perfecta).toBe(2);
    off();
    await t.reset();
    expect(t.snapshot()).toEqual({});
  });
});
