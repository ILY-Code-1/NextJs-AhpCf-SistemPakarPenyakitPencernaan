import { describe, expect, it } from 'vitest';
import { deriveCfPakar } from './derive-cf-pakar';

describe('deriveCfPakar', () => {
  it('normalizes by max so the dominant gejala becomes 1', () => {
    const input = { G1: 0.5541, G2: 0.2718, G3: 0.1121 };
    const out = deriveCfPakar(input);
    expect(out.G1).toBeCloseTo(1, 10);
    expect(out.G2).toBeCloseTo(0.2718 / 0.5541, 10);
    expect(out.G3).toBeCloseTo(0.1121 / 0.5541, 10);
  });

  it('returns empty object for empty input', () => {
    expect(deriveCfPakar({})).toEqual({});
  });

  it('throws when max is not positive', () => {
    expect(() => deriveCfPakar({ G1: 0, G2: 0 })).toThrow();
  });
});
