import { describe, expect, it } from 'vitest';
import { buildMatrix } from '@/core/ahp/matrix';
import { computeWeights, weightsToRecord } from '@/core/ahp/weights';
import { FIXTURE_X, FIXTURE_Y, type AhpFixture } from '@/test/fixtures/ahp';
import { EXPECTED_MODE_A, EXPECTED_MODE_B, PERSEN_TOLERANCE, USER_ANSWERS_SPEC } from '@/test/fixtures/cf';
import { evaluate, type EvaluatePenyakitInput } from './evaluate';

function penyakitFromFixture(fixture: AhpFixture, id: string, nama: string): EvaluatePenyakitInput {
  const matrix = buildMatrix({ gejalaIds: fixture.gejalaIds, pairs: fixture.pairs });
  const weights = computeWeights(matrix);
  const bobotAhp = weightsToRecord(fixture.gejalaIds, weights);
  return { penyakitId: id, penyakitNama: nama, bobotAhp };
}

const DEFAULT_CONFIG = {
  ambangMinimum: 20,
  ambangSelisih: 5,
  topN: 3,
} as const;

describe('evaluate against plan §7.3 fixtures', () => {
  it('Mode A: X ≈ 59.00, Y ≈ 22.10 within 0.2 point', () => {
    const result = evaluate({
      penyakit: [
        penyakitFromFixture(FIXTURE_X, 'px', 'Penyakit X'),
        penyakitFromFixture(FIXTURE_Y, 'py', 'Penyakit Y'),
      ],
      jawabanGejala: USER_ANSWERS_SPEC,
      mode: 'A',
      ...DEFAULT_CONFIG,
    });
    const xPersen = result.allRanked.find((r) => r.penyakitId === 'px')?.persen ?? -1;
    const yPersen = result.allRanked.find((r) => r.penyakitId === 'py')?.persen ?? -1;
    expect(Math.abs(xPersen - EXPECTED_MODE_A.xPersen)).toBeLessThan(PERSEN_TOLERANCE);
    expect(Math.abs(yPersen - EXPECTED_MODE_A.yPersen)).toBeLessThan(PERSEN_TOLERANCE);
    expect(result.status).toBe('ok');
    expect(result.hasil[0]?.penyakitId).toBe('px');
  });

  it('Mode B: X ≈ 88.79, Y ≈ 42.77 within 0.2 point', () => {
    const result = evaluate({
      penyakit: [
        penyakitFromFixture(FIXTURE_X, 'px', 'Penyakit X'),
        penyakitFromFixture(FIXTURE_Y, 'py', 'Penyakit Y'),
      ],
      jawabanGejala: USER_ANSWERS_SPEC,
      mode: 'B',
      ...DEFAULT_CONFIG,
    });
    const xPersen = result.allRanked.find((r) => r.penyakitId === 'px')?.persen ?? -1;
    const yPersen = result.allRanked.find((r) => r.penyakitId === 'py')?.persen ?? -1;
    expect(Math.abs(xPersen - EXPECTED_MODE_B.xPersen)).toBeLessThan(PERSEN_TOLERANCE);
    expect(Math.abs(yPersen - EXPECTED_MODE_B.yPersen)).toBeLessThan(PERSEN_TOLERANCE);
    expect(result.status).toBe('ok');
    expect(result.hasil[0]?.penyakitId).toBe('px');
  });
});

describe('evaluate status outcomes', () => {
  const px = {
    penyakitId: 'px',
    penyakitNama: 'Penyakit X',
    bobotAhp: { G1: 0.5 },
  };
  const py = {
    penyakitId: 'py',
    penyakitNama: 'Penyakit Y',
    bobotAhp: { G1: 0.5 },
  };

  it('returns belum_cukup when all answers are zero', () => {
    const result = evaluate({
      penyakit: [px, py],
      jawabanGejala: { G1: 0 },
      mode: 'A',
      ...DEFAULT_CONFIG,
    });
    expect(result.status).toBe('belum_cukup');
    expect(result.hasil).toEqual([]);
  });

  it('returns belum_cukup when top persen < ambangMinimum', () => {
    const result = evaluate({
      penyakit: [{ penyakitId: 'a', penyakitNama: 'A', bobotAhp: { G1: 0.1 } }],
      jawabanGejala: { G1: 1 },
      mode: 'A',
      ambangMinimum: 20,
      ambangSelisih: 5,
      topN: 3,
    });
    expect(result.status).toBe('belum_cukup');
  });

  it('returns tumpang_tindih when top two are too close', () => {
    const result = evaluate({
      penyakit: [
        { penyakitId: 'a', penyakitNama: 'A', bobotAhp: { G1: 0.5 } },
        { penyakitId: 'b', penyakitNama: 'B', bobotAhp: { G1: 0.5 } },
      ],
      jawabanGejala: { G1: 1 },
      mode: 'A',
      ambangMinimum: 20,
      ambangSelisih: 5,
      topN: 3,
    });
    expect(result.status).toBe('tumpang_tindih');
    expect(result.hasil).toHaveLength(2);
  });

  it('returns ok when there is a clear leader', () => {
    const result = evaluate({
      penyakit: [
        { penyakitId: 'a', penyakitNama: 'A', bobotAhp: { G1: 1.0 } },
        { penyakitId: 'b', penyakitNama: 'B', bobotAhp: { G1: 0.3 } },
      ],
      jawabanGejala: { G1: 1 },
      mode: 'A',
      ambangMinimum: 20,
      ambangSelisih: 5,
      topN: 3,
    });
    expect(result.status).toBe('ok');
    expect(result.hasil[0]?.penyakitId).toBe('a');
  });

  it('caps hasil at topN', () => {
    const result = evaluate({
      penyakit: Array.from({ length: 7 }, (_, i) => ({
        penyakitId: `p${i}`,
        penyakitNama: `P${i}`,
        bobotAhp: { G1: 1 - i * 0.1 },
      })),
      jawabanGejala: { G1: 1 },
      mode: 'A',
      ambangMinimum: 20,
      ambangSelisih: 1,
      topN: 3,
    });
    expect(result.hasil).toHaveLength(3);
    expect(result.allRanked).toHaveLength(7);
  });

  it('skips gejala not in a penyakit bobotAhp', () => {
    const result = evaluate({
      penyakit: [{ penyakitId: 'a', penyakitNama: 'A', bobotAhp: { G1: 0.6 } }],
      jawabanGejala: { G1: 1, G99: 1 },
      mode: 'A',
      ambangMinimum: 20,
      ambangSelisih: 5,
      topN: 3,
    });
    expect(result.hasil[0]?.persen).toBeCloseTo(60, 10);
  });
});

describe('evaluate ambang edge cases (plan v1.1)', () => {
  const AMBANG = { ambangMinimum: 40, ambangSelisih: 4, topN: 3 } as const;

  it('p1 = 39.99 → belum_cukup', () => {
    const result = evaluate({
      penyakit: [{ penyakitId: 'a', penyakitNama: 'A', bobotAhp: { G1: 0.3999 } }],
      jawabanGejala: { G1: 1 },
      mode: 'A',
      ...AMBANG,
    });
    expect(result.status).toBe('belum_cukup');
    expect(result.hasil).toEqual([]);
  });

  it('p1 = 40.00 tepat → bukan belum_cukup (ambang inklusif)', () => {
    const result = evaluate({
      penyakit: [{ penyakitId: 'a', penyakitNama: 'A', bobotAhp: { G1: 0.4 } }],
      jawabanGejala: { G1: 1 },
      mode: 'A',
      ...AMBANG,
    });
    expect(result.status).not.toBe('belum_cukup');
    expect(result.hasil[0]?.persen).toBeCloseTo(40, 10);
  });

  it('(p1 − p2) = 4.00 tepat → tumpang_tindih (ambang inklusif)', () => {
    const result = evaluate({
      penyakit: [
        { penyakitId: 'a', penyakitNama: 'A', bobotAhp: { G1: 0.5 } },
        { penyakitId: 'b', penyakitNama: 'B', bobotAhp: { G1: 0.46 } },
      ],
      jawabanGejala: { G1: 1 },
      mode: 'A',
      ...AMBANG,
    });
    expect(result.status).toBe('tumpang_tindih');
    expect(result.hasil).toHaveLength(2);
  });

  it('(p1 − p2) = 4.01 → ok', () => {
    const result = evaluate({
      penyakit: [
        { penyakitId: 'a', penyakitNama: 'A', bobotAhp: { G1: 0.5 } },
        { penyakitId: 'b', penyakitNama: 'B', bobotAhp: { G1: 0.4599 } },
      ],
      jawabanGejala: { G1: 1 },
      mode: 'A',
      ...AMBANG,
    });
    expect(result.status).toBe('ok');
  });
});
