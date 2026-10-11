export const RI_TABLE: Readonly<Record<number, number>> = {
  1: 0,
  2: 0,
  3: 0.58,
  4: 0.9,
  5: 1.12,
  6: 1.24,
  7: 1.32,
  8: 1.41,
  9: 1.45,
  10: 1.49,
};

export const CR_CONSISTENT_THRESHOLD = 0.1;

export const SAATY_SCALE: readonly number[] = [
  1 / 9,
  1 / 8,
  1 / 7,
  1 / 6,
  1 / 5,
  1 / 4,
  1 / 3,
  1 / 2,
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
] as const;

export const SAATY_INTEGERS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export const MIN_GEJALA_PER_PENYAKIT = 2;
export const MAX_GEJALA_PER_PENYAKIT = 10;
export const MAX_GEJALA_PER_PENYAKIT_RECOMMENDED = 9;

export const DEFAULT_SKALA_CF: readonly { readonly label: string; readonly nilai: number }[] = [
  { label: 'Tidak', nilai: 0 },
  { label: 'Sedikit yakin', nilai: 0.4 },
  { label: 'Cukup yakin', nilai: 0.6 },
  { label: 'Yakin', nilai: 0.8 },
  { label: 'Sangat yakin', nilai: 1 },
] as const;

export const DEFAULT_CF_MODE = 'B' as const;
export const DEFAULT_BATAS_UMUR = 18;
export const DEFAULT_UMUR_MAKS = 120;
export const DEFAULT_AMBANG_MINIMUM = 20;
export const DEFAULT_AMBANG_SELISIH = 5;
export const DEFAULT_TOP_N = 3;
