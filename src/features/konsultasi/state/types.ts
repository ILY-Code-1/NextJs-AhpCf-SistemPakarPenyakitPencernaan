import type { JenisKelamin } from '@/schemas/shared';

export interface KonsultasiState {
  readonly umur: number | null;
  readonly jenisKelamin: JenisKelamin | null;
  readonly lamaKeluhanHari: number | null;
  readonly redFlagYa: readonly string[];
  readonly jawabanGejala: Readonly<Record<string, number>>;
}

export const INITIAL_KONSULTASI_STATE: KonsultasiState = {
  umur: null,
  jenisKelamin: null,
  lamaKeluhanHari: null,
  redFlagYa: [],
  jawabanGejala: {},
};

export const KONSULTASI_STORAGE_KEY = 'gal.konsultasi.v1';
