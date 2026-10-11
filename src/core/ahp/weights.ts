import type { Matrix } from '../types';
import { validateSquareMatrix } from './matrix';

export function computeWeights(matrix: Matrix): number[] {
  validateSquareMatrix(matrix);
  const n = matrix.length;
  const colSums = new Array<number>(n).fill(0);
  for (let i = 0; i < n; i++) {
    const row = matrix[i]!;
    for (let j = 0; j < n; j++) {
      colSums[j] = colSums[j]! + row[j]!;
    }
  }
  const weights = new Array<number>(n).fill(0);
  for (let i = 0; i < n; i++) {
    const row = matrix[i]!;
    let sum = 0;
    for (let j = 0; j < n; j++) {
      sum += row[j]! / colSums[j]!;
    }
    weights[i] = sum / n;
  }
  return weights;
}

export function weightsToRecord(
  gejalaIds: readonly string[],
  weights: readonly number[],
): Record<string, number> {
  if (gejalaIds.length !== weights.length) {
    throw new Error('Panjang gejalaIds dan weights tidak sama');
  }
  const out: Record<string, number> = {};
  for (let i = 0; i < gejalaIds.length; i++) {
    out[gejalaIds[i]!] = weights[i]!;
  }
  return out;
}
