import { describe, expect, it } from 'vitest';
import { FIXTURE_X } from '@/test/fixtures/ahp';
import { aggregateByGeometricMean } from './aggregate';
import { buildMatrix } from './matrix';

describe('aggregateByGeometricMean', () => {
  it('equals the single input when matrices are identical', () => {
    const matrix = buildMatrix({ gejalaIds: FIXTURE_X.gejalaIds, pairs: FIXTURE_X.pairs });
    const out = aggregateByGeometricMean([matrix, matrix]);
    for (let i = 0; i < matrix.length; i++) {
      for (let j = 0; j < matrix.length; j++) {
        expect(out[i]![j]).toBeCloseTo(matrix[i]![j]!, 10);
      }
    }
  });

  it('computes element-wise geometric mean for two different matrices', () => {
    const a = [
      [1, 4],
      [1 / 4, 1],
    ];
    const b = [
      [1, 9],
      [1 / 9, 1],
    ];
    const out = aggregateByGeometricMean([a, b]);
    expect(out[0]![1]).toBeCloseTo(6, 10);
    expect(out[1]![0]).toBeCloseTo(1 / 6, 10);
  });

  it('throws when matrix sizes differ', () => {
    const a = [
      [1, 2],
      [1 / 2, 1],
    ];
    const b = [[1]];
    expect(() => aggregateByGeometricMean([a, b])).toThrow(/berukuran sama/);
  });

  it('throws when no matrices are given', () => {
    expect(() => aggregateByGeometricMean([])).toThrow(/Tidak ada matriks/);
  });
});
