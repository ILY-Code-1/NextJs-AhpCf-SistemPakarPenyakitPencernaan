import { isValidSaatyValue } from '@/schemas/ahp';
import {
  MAX_GEJALA_PER_PENYAKIT,
  MIN_GEJALA_PER_PENYAKIT,
} from '../constants';
import type { Matrix } from '../types';

export function pairKey(idI: string, idJ: string): string {
  return `${idI}_${idJ}`;
}

export interface BuildMatrixInput {
  readonly gejalaIds: readonly string[];
  readonly pairs: Readonly<Record<string, number>>;
}

export function buildMatrix({ gejalaIds, pairs }: BuildMatrixInput): number[][] {
  const n = gejalaIds.length;
  if (n < MIN_GEJALA_PER_PENYAKIT) {
    throw new Error(`Matriks AHP butuh minimal ${MIN_GEJALA_PER_PENYAKIT} gejala`);
  }
  if (n > MAX_GEJALA_PER_PENYAKIT) {
    throw new Error(`Matriks AHP maksimal ${MAX_GEJALA_PER_PENYAKIT} gejala`);
  }

  const expectedPairs = (n * (n - 1)) / 2;
  const providedKeys = Object.keys(pairs);
  if (providedKeys.length !== expectedPairs) {
    throw new Error(
      `Jumlah pasangan tidak sesuai: butuh ${expectedPairs}, terima ${providedKeys.length}`,
    );
  }

  const m: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(1));

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const idI = gejalaIds[i]!;
      const idJ = gejalaIds[j]!;
      const key = pairKey(idI, idJ);
      const v = pairs[key];
      if (v === undefined) {
        throw new Error(`Pasangan ${key} tidak ditemukan`);
      }
      if (!isValidSaatyValue(v)) {
        throw new Error(`Nilai ${v} di luar skala Saaty pada pasangan ${key}`);
      }
      m[i]![j] = v;
      m[j]![i] = 1 / v;
    }
  }

  return m;
}

export function validateSquareMatrix(m: Matrix): void {
  const n = m.length;
  if (n < 1) {
    throw new Error('Matriks kosong');
  }
  for (let i = 0; i < n; i++) {
    const row = m[i];
    if (!row || row.length !== n) {
      throw new Error('Matriks tidak persegi');
    }
    for (let j = 0; j < n; j++) {
      const v = row[j];
      if (v === undefined || !Number.isFinite(v) || v <= 0) {
        throw new Error(`Nilai sel [${i},${j}] tidak valid`);
      }
    }
  }
}
