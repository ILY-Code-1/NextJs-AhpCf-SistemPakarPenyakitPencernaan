import { CR_CONSISTENT_THRESHOLD, RI_TABLE } from '../constants';
import type { AhpWorstPair, Matrix } from '../types';
import { validateSquareMatrix } from './matrix';

export function computeLambdaMax(matrix: Matrix, weights: readonly number[]): number {
  validateSquareMatrix(matrix);
  const n = matrix.length;
  if (weights.length !== n) {
    throw new Error('Panjang weights tidak cocok dengan ukuran matriks');
  }
  const colSums = new Array<number>(n).fill(0);
  for (let i = 0; i < n; i++) {
    const row = matrix[i]!;
    for (let j = 0; j < n; j++) {
      colSums[j] = colSums[j]! + row[j]!;
    }
  }
  let lambdaMax = 0;
  for (let j = 0; j < n; j++) {
    lambdaMax += colSums[j]! * weights[j]!;
  }
  return lambdaMax;
}

export function computeCI(lambdaMax: number, n: number): number {
  if (n < 2) return 0;
  return (lambdaMax - n) / (n - 1);
}

export function computeCR(ci: number, n: number): number {
  if (n <= 2) return 0;
  const ri = RI_TABLE[n];
  if (ri === undefined) {
    throw new Error(`RI tidak tersedia untuk n=${n}`);
  }
  if (ri === 0) return 0;
  return ci / ri;
}

export function isConsistent(cr: number): boolean {
  return cr <= CR_CONSISTENT_THRESHOLD;
}

export function findWorstPair(
  matrix: Matrix,
  weights: readonly number[],
  gejalaIds: readonly string[],
): AhpWorstPair | null {
  validateSquareMatrix(matrix);
  const n = matrix.length;
  if (weights.length !== n || gejalaIds.length !== n) {
    throw new Error('Panjang weights atau gejalaIds tidak cocok dengan matriks');
  }
  let worst: AhpWorstPair | null = null;
  let worstResidual = -Infinity;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const actual = matrix[i]![j]!;
      const ideal = weights[i]! / weights[j]!;
      const residual = Math.abs(Math.log(actual) - Math.log(ideal));
      if (residual > worstResidual) {
        worstResidual = residual;
        worst = {
          i,
          j,
          idI: gejalaIds[i]!,
          idJ: gejalaIds[j]!,
          actual,
          ideal,
        };
      }
    }
  }
  return worst;
}
