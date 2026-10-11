import { describe, expect, it } from 'vitest';
import { FIXTURE_X, FIXTURE_Y } from '@/test/fixtures/ahp';
import { buildMatrix } from './matrix';
import { computeWeights, weightsToRecord } from './weights';

const BOBOT_TOLERANCE = 1e-3;

describe('computeWeights', () => {
  it('matches fixture X expected weights within 1e-3', () => {
    const matrix = buildMatrix({ gejalaIds: FIXTURE_X.gejalaIds, pairs: FIXTURE_X.pairs });
    const weights = computeWeights(matrix);
    const record = weightsToRecord(FIXTURE_X.gejalaIds, weights);
    for (const [id, expected] of Object.entries(FIXTURE_X.expected.bobot)) {
      expect(record[id]).toBeCloseTo(expected, 3);
      expect(Math.abs(record[id]! - expected)).toBeLessThan(BOBOT_TOLERANCE);
    }
  });

  it('matches fixture Y expected weights within 1e-3', () => {
    const matrix = buildMatrix({ gejalaIds: FIXTURE_Y.gejalaIds, pairs: FIXTURE_Y.pairs });
    const weights = computeWeights(matrix);
    const record = weightsToRecord(FIXTURE_Y.gejalaIds, weights);
    for (const [id, expected] of Object.entries(FIXTURE_Y.expected.bobot)) {
      expect(record[id]).toBeCloseTo(expected, 3);
      expect(Math.abs(record[id]! - expected)).toBeLessThan(BOBOT_TOLERANCE);
    }
  });

  it('returns weights that sum to 1', () => {
    const matrix = buildMatrix({ gejalaIds: FIXTURE_X.gejalaIds, pairs: FIXTURE_X.pairs });
    const weights = computeWeights(matrix);
    const sum = weights.reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1, 10);
  });

  it('handles 2x2 matrix', () => {
    const weights = computeWeights([
      [1, 3],
      [1 / 3, 1],
    ]);
    expect(weights[0]).toBeCloseTo(0.75, 10);
    expect(weights[1]).toBeCloseTo(0.25, 10);
  });
});

describe('weightsToRecord', () => {
  it('maps ids to weights', () => {
    const record = weightsToRecord(['a', 'b'], [0.4, 0.6]);
    expect(record).toEqual({ a: 0.4, b: 0.6 });
  });

  it('throws on length mismatch', () => {
    expect(() => weightsToRecord(['a', 'b'], [0.5])).toThrow(/panjang/i);
  });
});
