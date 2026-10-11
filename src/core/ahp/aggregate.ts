import type { Matrix } from '../types';
import { validateSquareMatrix } from './matrix';

export function aggregateByGeometricMean(matrices: readonly Matrix[]): number[][] {
  if (matrices.length === 0) {
    throw new Error('Tidak ada matriks untuk diagregasi');
  }
  const first = matrices[0]!;
  validateSquareMatrix(first);
  const n = first.length;
  for (const m of matrices) {
    validateSquareMatrix(m);
    if (m.length !== n) {
      throw new Error('Semua matriks harus berukuran sama');
    }
  }
  const out: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let logSum = 0;
      for (const m of matrices) {
        logSum += Math.log(m[i]![j]!);
      }
      out[i]![j] = Math.exp(logSum / matrices.length);
    }
  }
  return out;
}
