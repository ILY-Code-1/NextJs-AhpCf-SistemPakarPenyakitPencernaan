import { describe, expect, it } from 'vitest';
import { deriveCfPakar } from './derive-cf-pakar';

describe('deriveCfPakar', () => {
  it('returns identity for Mode A', () => {
    const input = { G1: 0.5541, G2: 0.1121 };
    expect(deriveCfPakar(input, 'A')).toEqual(input);
  });

  it('normalizes by max for Mode B so max becomes 1', () => {
    const input = { G1: 0.5541, G2: 0.2718, G3: 0.1121 };
    const out = deriveCfPakar(input, 'B');
    expect(out.G1).toBeCloseTo(1, 10);
    expect(out.G2).toBeCloseTo(0.2718 / 0.5541, 10);
    expect(out.G3).toBeCloseTo(0.1121 / 0.5541, 10);
  });

  it('returns empty object for empty input', () => {
    expect(deriveCfPakar({}, 'A')).toEqual({});
    expect(deriveCfPakar({}, 'B')).toEqual({});
  });

  it('throws when Mode B max is not positive', () => {
    expect(() => deriveCfPakar({ G1: 0, G2: 0 }, 'B')).toThrow(/Mode B/);
  });
});
