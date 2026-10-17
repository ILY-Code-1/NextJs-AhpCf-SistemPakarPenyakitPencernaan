import { describe, expect, it } from 'vitest';
import {
  buildSnapshot,
  type SnapshotConfig,
  type SnapshotGejalaInput,
  type SnapshotPenyakitInput,
  type SnapshotRedFlagInput,
} from './build-snapshot';

const BASE_CONFIG: SnapshotConfig = {
  cfPakarMode: 'B',
  batasUmur: 18,
  umurWaspada: 50,
  ambangMinimum: 40,
  ambangSelisih: 4,
  topN: 3,
  skalaCfUser: [
    { label: 'Tidak pernah', nilai: 0 },
    { label: 'Selalu', nilai: 1 },
  ],
  tanyaLamaKeluhan: true,
  batasLamaKeluhanHari: 7,
  teksDisclaimer: 'disclaimer',
  teksTandaBahaya: 'bahaya',
  teksPeringatanUmur: 'peringatan umur',
  teksPeringatanLama: 'peringatan lama',
};

const now = Date.UTC(2026, 9, 10, 7, 32);

function makePenyakit(partial: Partial<SnapshotPenyakitInput> & { id: string }): SnapshotPenyakitInput {
  return {
    nama: partial.id,
    deskripsi: '',
    saran: '',
    catatanHasil: null,
    urutan: 1,
    aktif: true,
    gejala: [],
    ahpStatus: 'konsisten',
    ...partial,
  };
}

function makeGejala(id: string, aktif = true, urutan = 1): SnapshotGejalaInput {
  return {
    id,
    kode: id,
    nama: id,
    pertanyaanAwam: `Apakah ${id}?`,
    urutan,
    kelompok: null,
    aktif,
  };
}

function makeRedFlag(id: string, aktif = true, urutan = 1): SnapshotRedFlagInput {
  return { id, nama: id, pertanyaanAwam: `${id}?`, kelompok: null, urutan, aktif };
}

describe('buildSnapshot', () => {
  it('includes only aktif + konsisten penyakit and reports skipped reasons', () => {
    const penyakit = [
      makePenyakit({ id: 'p1', ahpStatus: 'konsisten', gejala: [{ gejalaId: 'g1', bobotAhp: 1 }] }),
      makePenyakit({ id: 'p2', aktif: false }),
      makePenyakit({ id: 'p3', ahpStatus: 'belum_diisi' }),
      makePenyakit({ id: 'p4', ahpStatus: 'tidak_konsisten' }),
      makePenyakit({ id: 'p5', ahpStatus: 'kedaluwarsa' }),
    ];
    const out = buildSnapshot({
      penyakit,
      gejala: [makeGejala('g1')],
      redFlag: [],
      config: BASE_CONFIG,
      version: 1,
      publishedAt: now,
    });
    expect(out.penyakit.map((p) => p.id)).toEqual(['p1']);
    expect(out.skipped).toEqual([
      { penyakitId: 'p2', nama: 'p2', reason: 'tidak_aktif' },
      { penyakitId: 'p3', nama: 'p3', reason: 'ahp_belum_diisi' },
      { penyakitId: 'p4', nama: 'p4', reason: 'ahp_tidak_konsisten' },
      { penyakitId: 'p5', nama: 'p5', reason: 'ahp_kedaluwarsa' },
    ]);
  });

  it('includes only gejala referenced by published penyakit and that are aktif', () => {
    const out = buildSnapshot({
      penyakit: [
        makePenyakit({
          id: 'p1',
          gejala: [
            { gejalaId: 'g1', bobotAhp: 0.6 },
            { gejalaId: 'g2', bobotAhp: 0.4 },
          ],
        }),
      ],
      gejala: [
        makeGejala('g1', true, 2),
        makeGejala('g2', false, 1),
        makeGejala('g3', true, 3),
      ],
      redFlag: [],
      config: BASE_CONFIG,
      version: 1,
      publishedAt: now,
    });
    expect(out.gejala.map((g) => g.id)).toEqual(['g1']);
  });

  it('includes only aktif red flags sorted by urutan', () => {
    const out = buildSnapshot({
      penyakit: [],
      gejala: [],
      redFlag: [
        makeRedFlag('r2', true, 2),
        makeRedFlag('r1', true, 1),
        makeRedFlag('r3', false, 3),
      ],
      config: BASE_CONFIG,
      version: 1,
      publishedAt: now,
    });
    expect(out.redFlag.map((r) => r.id)).toEqual(['r1', 'r2']);
  });

  it('passes version, publishedAt, config, and skalaCfUser through unchanged', () => {
    const out = buildSnapshot({
      penyakit: [],
      gejala: [],
      redFlag: [],
      config: BASE_CONFIG,
      version: 42,
      publishedAt: now,
    });
    expect(out.version).toBe(42);
    expect(out.publishedAt).toBe(now);
    expect(out.config).toEqual(BASE_CONFIG);
    expect(out.skalaCfUser).toEqual(BASE_CONFIG.skalaCfUser);
  });

  it('sorts published penyakit by urutan', () => {
    const out = buildSnapshot({
      penyakit: [
        makePenyakit({ id: 'p-later', urutan: 10 }),
        makePenyakit({ id: 'p-earlier', urutan: 1 }),
      ],
      gejala: [],
      redFlag: [],
      config: BASE_CONFIG,
      version: 1,
      publishedAt: now,
    });
    expect(out.penyakit.map((p) => p.id)).toEqual(['p-earlier', 'p-later']);
  });
});
