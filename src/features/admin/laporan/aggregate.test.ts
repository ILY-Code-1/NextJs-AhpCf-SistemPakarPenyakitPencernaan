import { describe, expect, it } from 'vitest';
import {
  computeKpis,
  distribusiPenyakitTeratas,
  kelompokUmur,
  penyakitTerbanyak,
  rasioJenisKelamin,
  rataRataUmur,
  trenPerMinggu,
  type AggregateInput,
} from './aggregate';

function sample(overrides: Partial<AggregateInput> = {}): AggregateInput {
  return {
    waktu: new Date(2026, 9, 10),
    umur: 30,
    jenisKelamin: 'P',
    status: 'ok',
    adaRedFlag: false,
    hasil: [{ penyakitId: 'p1', penyakitNama: 'Penyakit A', persen: 72 }],
    ...overrides,
  };
}

describe('computeKpis', () => {
  it('aggregates totals, red flag count, belum cukup, and avg top persen', () => {
    const items: AggregateInput[] = [
      sample({ hasil: [{ penyakitId: 'p1', penyakitNama: 'A', persen: 80 }] }),
      sample({ adaRedFlag: true, hasil: [{ penyakitId: 'p1', penyakitNama: 'A', persen: 60 }] }),
      sample({ status: 'belum_cukup', hasil: [] }),
      sample({ hasil: [{ penyakitId: 'p2', penyakitNama: 'B', persen: 40 }] }),
    ];
    const kpi = computeKpis(items);
    expect(kpi.total).toBe(4);
    expect(kpi.denganTandaBahaya).toBe(1);
    expect(kpi.belumCukup).toBe(1);
    expect(kpi.rataRataTeratasPersen).toBeCloseTo((80 + 60 + 40) / 3, 5);
  });

  it('handles empty input', () => {
    expect(computeKpis([])).toEqual({ total: 0, denganTandaBahaya: 0, belumCukup: 0, rataRataTeratasPersen: 0 });
  });
});

describe('rasioJenisKelamin', () => {
  it('counts L and P and computes ratios', () => {
    const items = [
      sample({ jenisKelamin: 'L' }),
      sample({ jenisKelamin: 'P' }),
      sample({ jenisKelamin: 'P' }),
      sample({ jenisKelamin: 'L' }),
    ];
    const r = rasioJenisKelamin(items);
    const map = new Map(r.map((x) => [x.key, x]));
    expect(map.get('L')?.count).toBe(2);
    expect(map.get('P')?.count).toBe(2);
    expect(map.has('T')).toBe(false);
    expect(map.get('P')?.ratio).toBeCloseTo(0.5, 5);
  });

  it("menyertakan bucket 'Tidak diketahui' hanya saat ada data historis 'T'", () => {
    const items = [
      sample({ jenisKelamin: 'L' }),
      sample({ jenisKelamin: 'T' }),
    ];
    const r = rasioJenisKelamin(items);
    const map = new Map(r.map((x) => [x.key, x]));
    expect(map.get('T')?.count).toBe(1);
    expect(map.get('T')?.label).toBe('Tidak diketahui');
  });
});

describe('kelompokUmur', () => {
  it('buckets umur ke rentang', () => {
    const items = [sample({ umur: 20 }), sample({ umur: 25 }), sample({ umur: 65 })];
    const bars = kelompokUmur(items);
    const map = new Map(bars.map((b) => [b.key, b.value]));
    expect(map.get('18-24')).toBe(1);
    expect(map.get('25-34')).toBe(1);
    expect(map.get('65+')).toBe(1);
  });
});

describe('distribusiPenyakitTeratas', () => {
  it('menghitung peringkat 1 per penyakit dan menandai belum cukup', () => {
    const items = [
      sample({ hasil: [{ penyakitId: 'p1', penyakitNama: 'A', persen: 50 }] }),
      sample({ hasil: [{ penyakitId: 'p1', penyakitNama: 'A', persen: 55 }] }),
      sample({ hasil: [{ penyakitId: 'p2', penyakitNama: 'B', persen: 60 }] }),
      sample({ status: 'belum_cukup', hasil: [] }),
    ];
    const dist = distribusiPenyakitTeratas(items);
    expect(dist[0]?.label).toBe('A');
    expect(dist[0]?.value).toBe(2);
    expect(dist.find((d) => d.key === '__belum_cukup')?.value).toBe(1);
  });
});

describe('trenPerMinggu', () => {
  it('mengelompokkan ke awal minggu (Senin)', () => {
    const items = [
      sample({ waktu: new Date(2026, 9, 5) }), // Mon
      sample({ waktu: new Date(2026, 9, 6) }), // Tue
      sample({ waktu: new Date(2026, 9, 12) }), // Mon berikutnya
    ];
    const tren = trenPerMinggu(items);
    expect(tren).toHaveLength(2);
    expect(tren[0]?.count).toBe(2);
    expect(tren[1]?.count).toBe(1);
  });
});

describe('penyakitTerbanyak dan rataRataUmur', () => {
  it('penyakitTerbanyak mengembalikan nama + count peringkat 1', () => {
    const items = [
      sample({ hasil: [{ penyakitId: 'p1', penyakitNama: 'A', persen: 80 }] }),
      sample({ hasil: [{ penyakitId: 'p1', penyakitNama: 'A', persen: 60 }] }),
      sample({ hasil: [{ penyakitId: 'p2', penyakitNama: 'B', persen: 40 }] }),
    ];
    expect(penyakitTerbanyak(items)).toEqual({ nama: 'A', count: 2 });
  });

  it('rataRataUmur mengembalikan rata-rata', () => {
    expect(rataRataUmur([sample({ umur: 20 }), sample({ umur: 30 })])).toBeCloseTo(25, 5);
    expect(rataRataUmur([])).toBe(0);
  });
});
