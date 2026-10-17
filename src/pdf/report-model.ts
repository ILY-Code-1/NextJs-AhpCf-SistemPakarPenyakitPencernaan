import type { EvaluateResult, EvaluateStatus } from '@/core/cf/evaluate';
import type { PeringatanResult } from '@/core/cf/warnings';
import {
  buildReportId,
  formatDateTime,
  formatJenisKelamin,
  formatUmur,
  labelForSkala,
} from '@/lib/format';
import type { Kb, PublishedPenyakit } from '@/schemas/kb';
import type { JenisKelamin } from '@/schemas/shared';

export interface ReportHasilItem {
  readonly peringkat: number;
  readonly penyakitId: string;
  readonly penyakitNama: string;
  readonly persen: number;
  readonly deskripsi: string;
  readonly catatanHasil: string | null;
  readonly saranLines: readonly string[];
}

export interface ReportRedFlagItem {
  readonly id: string;
  readonly nama: string;
  readonly pertanyaanAwam: string;
  readonly kelompok: string | null;
}

export interface ReportGejalaItem {
  readonly kode: string;
  readonly nama: string;
  readonly pertanyaanAwam: string;
  readonly jawabanLabel: string;
}

export interface ReportModel {
  readonly reportId: string;
  readonly waktu: Date;
  readonly waktuLabel: string;
  readonly umur: number;
  readonly umurLabel: string;
  readonly jenisKelamin: JenisKelamin;
  readonly jenisKelaminLabel: string;
  readonly lamaKeluhanHari: number | null;
  readonly status: EvaluateStatus;
  readonly hasil: readonly ReportHasilItem[];
  readonly redFlagYa: readonly ReportRedFlagItem[];
  readonly adaRedFlag: boolean;
  readonly peringatanUmurText: string | null;
  readonly peringatanLamaText: string | null;
  readonly jawabanTerisi: readonly ReportGejalaItem[];
  readonly gejalaTidakTerjawab: number;
  readonly teksDisclaimer: string;
}

export interface BuildReportModelInput {
  readonly waktu: Date;
  readonly umur: number;
  readonly jenisKelamin: JenisKelamin;
  readonly lamaKeluhanHari: number | null;
  readonly jawabanGejala: Readonly<Record<string, number>>;
  readonly redFlagYa: readonly string[];
  readonly result: EvaluateResult;
  readonly peringatan: PeringatanResult;
  readonly kb: Kb;
  readonly docId?: string | null;
}

function splitSaran(saran: string): string[] {
  return saran
    .split(/\r?\n|•|·/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function findPenyakit(kb: Kb, id: string): PublishedPenyakit | undefined {
  return kb.penyakit.find((p) => p.id === id);
}

export function buildReportModel(input: BuildReportModelInput): ReportModel {
  const {
    waktu,
    umur,
    jenisKelamin,
    lamaKeluhanHari,
    jawabanGejala,
    redFlagYa,
    result,
    peringatan,
    kb,
    docId,
  } = input;
  const skala = kb.config.skalaCfUser;

  const hasil: ReportHasilItem[] = result.hasil.map((h, idx) => {
    const penyakit = findPenyakit(kb, h.penyakitId);
    return {
      peringkat: idx + 1,
      penyakitId: h.penyakitId,
      penyakitNama: h.penyakitNama,
      persen: h.persen,
      deskripsi: penyakit?.deskripsi ?? '',
      catatanHasil: penyakit?.catatanHasil ?? null,
      saranLines: splitSaran(penyakit?.saran ?? ''),
    };
  });

  const redFlagLookup = new Map(kb.redFlag.map((r) => [r.id, r]));
  const redFlagYaItems: ReportRedFlagItem[] = redFlagYa
    .map((id) => redFlagLookup.get(id))
    .filter((rf): rf is NonNullable<typeof rf> => Boolean(rf))
    .map((rf) => ({
      id: rf.id,
      nama: rf.nama,
      pertanyaanAwam: rf.pertanyaanAwam,
      kelompok: rf.kelompok,
    }));

  const gejalaLookup = new Map(kb.gejala.map((g) => [g.id, g]));
  const jawabanTerisi: ReportGejalaItem[] = Object.entries(jawabanGejala)
    .filter(([, v]) => v > 0)
    .map(([id, v]) => {
      const g = gejalaLookup.get(id);
      return {
        kode: g?.kode ?? id,
        nama: g?.nama ?? id,
        pertanyaanAwam: g?.pertanyaanAwam ?? '',
        jawabanLabel: labelForSkala(skala, v),
      };
    })
    .sort((a, b) => a.kode.localeCompare(b.kode));

  return {
    reportId: buildReportId(waktu, docId ?? undefined),
    waktu,
    waktuLabel: formatDateTime(waktu),
    umur,
    umurLabel: formatUmur(umur),
    jenisKelamin,
    jenisKelaminLabel: formatJenisKelamin(jenisKelamin),
    lamaKeluhanHari,
    status: result.status,
    hasil,
    redFlagYa: redFlagYaItems,
    adaRedFlag: redFlagYa.length > 0,
    peringatanUmurText: peringatan.umurWaspada ? kb.config.teksPeringatanUmur : null,
    peringatanLamaText: peringatan.lamaKeluhan ? kb.config.teksPeringatanLama : null,
    jawabanTerisi,
    gejalaTidakTerjawab: Math.max(0, kb.gejala.length - jawabanTerisi.length),
    teksDisclaimer: kb.config.teksDisclaimer,
  };
}
