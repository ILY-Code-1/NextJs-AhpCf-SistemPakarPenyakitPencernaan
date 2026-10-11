import { describe, expect, it } from 'vitest';
import { isValidSaatyValue } from '@/schemas/ahp';
import { FIXTURE_X } from '@/test/fixtures/ahp';
import { buildMatrix, pairKey, validateSquareMatrix } from './matrix';

describe('isValidSaatyValue', () => {
  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 1 / 2, 1 / 3, 1 / 5, 1 / 9])(
    'accepts %s',
    (v) => expect(isValidSaatyValue(v)).toBe(true),
  );

  it.each([0, -1, 10, 1 / 10, 0.3, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects %s',
    (v) => expect(isValidSaatyValue(v)).toBe(false),
  );
});

describe('pairKey', () => {
  it('joins two ids with underscore', () => {
    expect(pairKey('G1', 'G3')).toBe('G1_G3');
  });
});

describe('buildMatrix', () => {
  it('builds reciprocal matrix with diagonal 1', () => {
    const m = buildMatrix({ gejalaIds: FIXTURE_X.gejalaIds, pairs: FIXTURE_X.pairs });
    expect(m).toHaveLength(4);
    for (let i = 0; i < 4; i++) {
      expect(m[i]).toHaveLength(4);
      expect(m[i]![i]).toBe(1);
      for (let j = i + 1; j < 4; j++) {
        expect(m[j]![i]).toBeCloseTo(1 / m[i]![j]!, 10);
      }
    }
    expect(m[0]![1]).toBe(3);
    expect(m[0]![2]).toBe(5);
    expect(m[0]![3]).toBe(4);
    expect(m[1]![2]).toBe(2);
    expect(m[1]![3]).toBe(2);
    expect(m[2]![3]).toBe(1);
  });

  it('throws when n < 2', () => {
    expect(() => buildMatrix({ gejalaIds: ['G1'], pairs: {} })).toThrow(/minimal 2/);
  });

  it('throws when n > 10', () => {
    const gejalaIds = Array.from({ length: 11 }, (_, i) => `G${i}`);
    expect(() => buildMatrix({ gejalaIds, pairs: {} })).toThrow(/maksimal 10/);
  });

  it('throws when number of pairs is wrong', () => {
    expect(() =>
      buildMatrix({ gejalaIds: ['G1', 'G2', 'G3'], pairs: { G1_G2: 2 } }),
    ).toThrow(/Jumlah pasangan/);
  });

  it('throws when a specific pair is missing', () => {
    expect(() =>
      buildMatrix({
        gejalaIds: ['G1', 'G2', 'G3'],
        pairs: { G1_G2: 2, G1_G3: 3, G2_X: 1 },
      }),
    ).toThrow(/G2_G3/);
  });

  it('throws when a value is outside Saaty scale', () => {
    expect(() =>
      buildMatrix({
        gejalaIds: ['G1', 'G2'],
        pairs: { G1_G2: 10 },
      }),
    ).toThrow(/skala Saaty/);
  });
});

describe('validateSquareMatrix', () => {
  it('accepts valid matrix', () => {
    expect(() => validateSquareMatrix([[1, 2], [1 / 2, 1]])).not.toThrow();
  });

  it('rejects non-square matrix', () => {
    expect(() => validateSquareMatrix([[1, 2], [1 / 2]])).toThrow(/persegi/);
  });

  it('rejects zero or negative values', () => {
    expect(() => validateSquareMatrix([[1, 0], [1 / 2, 1]])).toThrow(/tidak valid/);
  });
});
