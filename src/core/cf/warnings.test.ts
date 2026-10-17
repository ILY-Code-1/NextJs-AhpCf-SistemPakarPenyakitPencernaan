import { describe, expect, it } from 'vitest';
import { computePeringatan } from './warnings';

const THRESHOLDS = { umurWaspada: 50, batasLamaKeluhanHari: 7 };

describe('computePeringatan — umurWaspada', () => {
  it('umur 49 → tanpa peringatan', () => {
    expect(computePeringatan({ umur: 49, lamaKeluhanHari: null }, THRESHOLDS).umurWaspada).toBe(false);
  });
  it('umur 50 → ada peringatan (ambang inklusif)', () => {
    expect(computePeringatan({ umur: 50, lamaKeluhanHari: null }, THRESHOLDS).umurWaspada).toBe(true);
  });
  it('umur 65 → ada peringatan', () => {
    expect(computePeringatan({ umur: 65, lamaKeluhanHari: null }, THRESHOLDS).umurWaspada).toBe(true);
  });
});

describe('computePeringatan — lamaKeluhan', () => {
  it('lamaKeluhanHari 6 → tanpa peringatan', () => {
    expect(computePeringatan({ umur: 30, lamaKeluhanHari: 6 }, THRESHOLDS).lamaKeluhan).toBe(false);
  });
  it('lamaKeluhanHari 7 → ada peringatan (ambang inklusif)', () => {
    expect(computePeringatan({ umur: 30, lamaKeluhanHari: 7 }, THRESHOLDS).lamaKeluhan).toBe(true);
  });
  it('lamaKeluhanHari null → tanpa peringatan', () => {
    expect(computePeringatan({ umur: 30, lamaKeluhanHari: null }, THRESHOLDS).lamaKeluhan).toBe(false);
  });
});
