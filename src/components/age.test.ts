import { describe, expect, it } from 'vitest';
import { ageFrom } from './AgeGate';

const NOW = new Date(2026, 11, 3); // 3 dic 2026

describe('control de edad', () => {
  it('calcula la edad cumplida', () => {
    expect(ageFrom(3, 12, 2008, NOW)).toBe(18);
    expect(ageFrom(4, 12, 2008, NOW)).toBe(17);
    expect(ageFrom(1, 1, 1990, NOW)).toBe(36);
  });
  it('rechaza fechas imposibles o futuras', () => {
    expect(ageFrom(31, 2, 2000, NOW)).toBeNull();
    expect(ageFrom(1, 13, 2000, NOW)).toBeNull();
    expect(ageFrom(1, 1, 2030, NOW)).toBeNull();
    expect(ageFrom(1, 1, 1800, NOW)).toBeNull();
  });
});
