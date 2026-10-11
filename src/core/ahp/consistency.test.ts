import { describe, expect, it } from 'vitest';
import { FIXTURE_INCONSISTENT_3, FIXTURE_X, FIXTURE_Y } from '@/test/fixtures/ahp';
import {
  computeCI,
  computeCR,
  computeLambdaMax,
  findWorstPair,
  isConsistent,
} from './consistency';
import { buildMatrix } from './matrix';
import { computeWeights } from './weights';

const LAMBDA_TOLERANCE = 2e-3;
const CI_TOLERANCE = 2e-3;
const CR_TOLERANCE = 2e-3;

describe('consistency on fixture X', () => {
  it('matches lambdaMax, CI, CR within tolerance', () => {
    const matrix = buildMatrix({ gejalaIds: FIXTURE_X.gejalaIds, pairs: FIXTURE_X.pairs });
    const weights = computeWeights(matrix);
    const lambdaMax = computeLambdaMax(matrix, weights);
    const ci = computeCI(lambdaMax, matrix.length);
    const cr = computeCR(ci, matrix.length);
    expect(Math.abs(lambdaMax - FIXTURE_X.expected.lambdaMax)).toBeLessThan(LAMBDA_TOLERANCE);
    expect(Math.abs(ci - FIXTURE_X.expected.ci)).toBeLessThan(CI_TOLERANCE);
    expect(Math.abs(cr - FIXTURE_X.expected.cr)).toBeLessThan(CR_TOLERANCE);
    expect(isConsistent(cr)).toBe(true);
  });
});

describe('consistency on fixture Y', () => {
  it('matches lambdaMax, CI, CR within tolerance', () => {
    const matrix = buildMatrix({ gejalaIds: FIXTURE_Y.gejalaIds, pairs: FIXTURE_Y.pairs });
    const weights = computeWeights(matrix);
    const lambdaMax = computeLambdaMax(matrix, weights);
    const ci = computeCI(lambdaMax, matrix.length);
    const cr = computeCR(ci, matrix.length);
    expect(Math.abs(lambdaMax - FIXTURE_Y.expected.lambdaMax)).toBeLessThan(LAMBDA_TOLERANCE);
    expect(Math.abs(ci - FIXTURE_Y.expected.ci)).toBeLessThan(CI_TOLERANCE);
    expect(Math.abs(cr - FIXTURE_Y.expected.cr)).toBeLessThan(CR_TOLERANCE);
    expect(isConsistent(cr)).toBe(true);
  });
});

describe('edge cases', () => {
  it('returns CR = 0 when n = 2', () => {
    const matrix = [
      [1, 3],
      [1 / 3, 1],
    ];
    const weights = computeWeights(matrix);
    const lambdaMax = computeLambdaMax(matrix, weights);
    const ci = computeCI(lambdaMax, 2);
    const cr = computeCR(ci, 2);
    expect(cr).toBe(0);
    expect(isConsistent(cr)).toBe(true);
  });

  it('detects CR > 0.1 for inconsistent matrix', () => {
    const matrix = buildMatrix({
      gejalaIds: FIXTURE_INCONSISTENT_3.gejalaIds,
      pairs: FIXTURE_INCONSISTENT_3.pairs,
    });
    const weights = computeWeights(matrix);
    const lambdaMax = computeLambdaMax(matrix, weights);
    const ci = computeCI(lambdaMax, 3);
    const cr = computeCR(ci, 3);
    expect(cr).toBeGreaterThan(0.1);
    expect(isConsistent(cr)).toBe(false);
  });

  it('throws for unsupported n', () => {
    expect(() => computeCR(0.1, 11)).toThrow(/RI tidak tersedia/);
  });
});

describe('findWorstPair', () => {
  it('returns a pair even for a consistent matrix', () => {
    const matrix = buildMatrix({ gejalaIds: FIXTURE_X.gejalaIds, pairs: FIXTURE_X.pairs });
    const weights = computeWeights(matrix);
    const worst = findWorstPair(matrix, weights, FIXTURE_X.gejalaIds);
    expect(worst).not.toBeNull();
  });

  it('flags the deliberately extreme pair as worst', () => {
    const matrix = buildMatrix({
      gejalaIds: ['A', 'B', 'C'],
      pairs: { A_B: 9, A_C: 2, B_C: 2 },
    });
    const weights = computeWeights(matrix);
    const worst = findWorstPair(matrix, weights, ['A', 'B', 'C']);
    expect(worst?.idI).toBe('A');
    expect(worst?.idJ).toBe('B');
  });
});
