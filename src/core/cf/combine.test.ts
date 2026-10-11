import { describe, expect, it } from 'vitest';
import { combineCf } from './combine';

describe('combineCf', () => {
  it('returns 0 for empty input', () => {
    expect(combineCf([])).toBe(0);
  });

  it('returns the single k for one value', () => {
    expect(combineCf([0.5])).toBeCloseTo(0.5, 10);
  });

  it('skips zero values', () => {
    expect(combineCf([0.5, 0, 0])).toBeCloseTo(0.5, 10);
  });

  it('applies the k + (1-cf) rule for two values', () => {
    expect(combineCf([0.5, 0.3])).toBeCloseTo(0.65, 10);
  });

  it('is order-invariant for positive values', () => {
    const a = combineCf([0.3, 0.5, 0.2]);
    const b = combineCf([0.5, 0.3, 0.2]);
    expect(a).toBeCloseTo(b, 10);
  });

  it('is bounded above by 1', () => {
    const cf = combineCf([0.9, 0.8, 0.9, 0.7]);
    expect(cf).toBeLessThan(1);
  });
});
