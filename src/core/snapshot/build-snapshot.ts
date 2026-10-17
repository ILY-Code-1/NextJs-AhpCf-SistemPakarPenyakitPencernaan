import type { CfMode } from '../cf/derive-cf-pakar';

export type AhpStatus = 'belum_diisi' | 'konsisten' | 'tidak_konsisten' | 'kedaluwarsa';

export interface SnapshotPenyakitGejala {
  readonly gejalaId: string;
  readonly bobotAhp: number;
}

export interface SnapshotPenyakitInput {
  readonly id: string;
  readonly nama: string;
  readonly deskripsi: string;
  readonly saran: string;
  readonly catatanHasil: string | null;
  readonly urutan: number;
  readonly aktif: boolean;
  readonly gejala: readonly SnapshotPenyakitGejala[];
  readonly ahpStatus: AhpStatus;
}

export interface SnapshotGejalaInput {
  readonly id: string;
  readonly kode: string;
  readonly nama: string;
  readonly pertanyaanAwam: string;
  readonly urutan: number;
  readonly kelompok: string | null;
  readonly aktif: boolean;
}

export interface SnapshotRedFlagInput {
  readonly id: string;
  readonly nama: string;
  readonly pertanyaanAwam: string;
  readonly kelompok: string | null;
  readonly urutan: number;
  readonly aktif: boolean;
}

export interface SnapshotSkalaCf {
  readonly label: string;
  readonly nilai: number;
}

export interface SnapshotConfig {
  readonly cfPakarMode: CfMode;
  readonly batasUmur: number;
  readonly umurWaspada: number;
  readonly ambangMinimum: number;
  readonly ambangSelisih: number;
  readonly topN: number;
  readonly skalaCfUser: readonly SnapshotSkalaCf[];
  readonly tanyaLamaKeluhan: boolean;
  readonly batasLamaKeluhanHari: number | null;
  readonly teksDisclaimer: string;
  readonly teksTandaBahaya: string;
  readonly teksPeringatanUmur: string;
  readonly teksPeringatanLama: string;
}

export interface BuildSnapshotInput {
  readonly penyakit: readonly SnapshotPenyakitInput[];
  readonly gejala: readonly SnapshotGejalaInput[];
  readonly redFlag: readonly SnapshotRedFlagInput[];
  readonly config: SnapshotConfig;
  readonly version: number;
  readonly publishedAt: Date | number;
}

export interface PublishedPenyakit {
  readonly id: string;
  readonly nama: string;
  readonly deskripsi: string;
  readonly saran: string;
  readonly catatanHasil: string | null;
  readonly urutan: number;
  readonly gejala: readonly SnapshotPenyakitGejala[];
}

export interface PublishedGejala {
  readonly id: string;
  readonly kode: string;
  readonly nama: string;
  readonly pertanyaanAwam: string;
  readonly urutan: number;
  readonly kelompok: string | null;
}

export interface PublishedRedFlag {
  readonly id: string;
  readonly nama: string;
  readonly pertanyaanAwam: string;
  readonly kelompok: string | null;
  readonly urutan: number;
}

export type SkipReason =
  | 'tidak_aktif'
  | 'ahp_belum_diisi'
  | 'ahp_tidak_konsisten'
  | 'ahp_kedaluwarsa';

export interface SkippedPenyakit {
  readonly penyakitId: string;
  readonly nama: string;
  readonly reason: SkipReason;
}

export interface SnapshotOutput {
  readonly version: number;
  readonly publishedAt: Date | number;
  readonly config: SnapshotConfig;
  readonly penyakit: readonly PublishedPenyakit[];
  readonly gejala: readonly PublishedGejala[];
  readonly redFlag: readonly PublishedRedFlag[];
  readonly skalaCfUser: readonly SnapshotSkalaCf[];
  readonly skipped: readonly SkippedPenyakit[];
}

function skipReason(p: SnapshotPenyakitInput): SkipReason | null {
  if (!p.aktif) return 'tidak_aktif';
  switch (p.ahpStatus) {
    case 'konsisten':
      return null;
    case 'belum_diisi':
      return 'ahp_belum_diisi';
    case 'tidak_konsisten':
      return 'ahp_tidak_konsisten';
    case 'kedaluwarsa':
      return 'ahp_kedaluwarsa';
  }
}

export function buildSnapshot(input: BuildSnapshotInput): SnapshotOutput {
  const { penyakit, gejala, redFlag, config, version, publishedAt } = input;

  const published: PublishedPenyakit[] = [];
  const skipped: SkippedPenyakit[] = [];
  const usedGejalaIds = new Set<string>();

  for (const p of penyakit) {
    const reason = skipReason(p);
    if (reason !== null) {
      skipped.push({ penyakitId: p.id, nama: p.nama, reason });
      continue;
    }
    published.push({
      id: p.id,
      nama: p.nama,
      deskripsi: p.deskripsi,
      saran: p.saran,
      catatanHasil: p.catatanHasil,
      urutan: p.urutan,
      gejala: p.gejala.map((g) => ({ gejalaId: g.gejalaId, bobotAhp: g.bobotAhp })),
    });
    for (const g of p.gejala) usedGejalaIds.add(g.gejalaId);
  }

  const aktifGejalaById = new Map(gejala.filter((g) => g.aktif).map((g) => [g.id, g]));
  const publishedGejala: PublishedGejala[] = [];
  for (const id of usedGejalaIds) {
    const g = aktifGejalaById.get(id);
    if (!g) continue;
    publishedGejala.push({
      id: g.id,
      kode: g.kode,
      nama: g.nama,
      pertanyaanAwam: g.pertanyaanAwam,
      urutan: g.urutan,
      kelompok: g.kelompok,
    });
  }
  publishedGejala.sort((a, b) => a.urutan - b.urutan);

  const publishedRedFlag: PublishedRedFlag[] = redFlag
    .filter((r) => r.aktif)
    .map((r) => ({
      id: r.id,
      nama: r.nama,
      pertanyaanAwam: r.pertanyaanAwam,
      kelompok: r.kelompok,
      urutan: r.urutan,
    }))
    .sort((a, b) => a.urutan - b.urutan);

  published.sort((a, b) => a.urutan - b.urutan);

  return {
    version,
    publishedAt,
    config,
    penyakit: published,
    gejala: publishedGejala,
    redFlag: publishedRedFlag,
    skalaCfUser: config.skalaCfUser,
    skipped,
  };
}
