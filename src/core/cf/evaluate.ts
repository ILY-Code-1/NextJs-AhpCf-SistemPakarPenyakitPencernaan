import { combineCf } from './combine';
import { deriveCfPakar, type CfMode } from './derive-cf-pakar';
import { rankByPersen, type PenyakitCf } from './rank';

export type EvaluateStatus = 'ok' | 'belum_cukup' | 'tumpang_tindih';

export interface EvaluatePenyakitInput {
  readonly penyakitId: string;
  readonly penyakitNama: string;
  readonly bobotAhp: Readonly<Record<string, number>>;
}

export interface EvaluateInput {
  readonly penyakit: readonly EvaluatePenyakitInput[];
  readonly jawabanGejala: Readonly<Record<string, number>>;
  readonly mode: CfMode;
  readonly ambangMinimum: number;
  readonly ambangSelisih: number;
  readonly topN: number;
}

export interface EvaluateResult {
  readonly status: EvaluateStatus;
  readonly hasil: readonly PenyakitCf[];
  readonly allRanked: readonly PenyakitCf[];
}

export function evaluate(input: EvaluateInput): EvaluateResult {
  const { penyakit, jawabanGejala, mode, ambangMinimum, ambangSelisih, topN } = input;

  const list: PenyakitCf[] = penyakit.map((p) => {
    const cfPakar = Object.keys(p.bobotAhp).length > 0 ? deriveCfPakar(p.bobotAhp, mode) : {};
    const ks: number[] = [];
    for (const [gejalaId, cfUser] of Object.entries(jawabanGejala)) {
      if (!(cfUser > 0)) continue;
      const cfp = cfPakar[gejalaId];
      if (cfp === undefined || cfp <= 0) continue;
      ks.push(cfp * cfUser);
    }
    const cf = combineCf(ks);
    return {
      penyakitId: p.penyakitId,
      penyakitNama: p.penyakitNama,
      cf,
      persen: cf * 100,
    };
  });

  const ranked = rankByPersen(list);
  const topList = ranked.slice(0, Math.max(0, topN));

  if (ranked.every((r) => r.persen < ambangMinimum)) {
    return { status: 'belum_cukup', hasil: [], allRanked: ranked };
  }

  const top1 = topList[0]?.persen ?? 0;
  const top2 = topList[1]?.persen;
  const status: EvaluateStatus =
    top2 !== undefined && top1 - top2 <= ambangSelisih ? 'tumpang_tindih' : 'ok';

  return { status, hasil: topList, allRanked: ranked };
}
