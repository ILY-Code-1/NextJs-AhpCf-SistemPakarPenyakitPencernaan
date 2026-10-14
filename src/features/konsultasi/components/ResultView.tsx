'use client';

import type { ReportModel } from '@/pdf/report-model';
import { BelumCukupCard } from './result/BelumCukupCard';
import { DangerBanner } from './result/DangerBanner';
import { DisclaimerCard } from './result/DisclaimerCard';
import { HasilHeader } from './result/HasilHeader';
import { NormalContent } from './result/NormalContent';
import { RingkasanJawabanCard } from './result/RingkasanJawabanCard';
import { TumpangTindihContent } from './result/TumpangTindihContent';

export interface ResultViewProps {
  readonly model: ReportModel;
  readonly gejalaTotal: number;
  readonly dangerVariant?: 'compact' | 'prominent';
  readonly onKonsultasiUlang?: () => void;
  readonly onUnduhPdf?: () => void;
  readonly pdfDisabled?: boolean;
}

export function ResultView({
  model,
  gejalaTotal,
  dangerVariant,
  onKonsultasiUlang,
  onUnduhPdf,
  pdfDisabled,
}: ResultViewProps) {
  const bannerVariant = dangerVariant ?? (model.status === 'belum_cukup' ? 'prominent' : 'compact');
  const headerTitle = model.adaRedFlag && bannerVariant === 'prominent' ? 'Hasil skrining gejala' : 'Hasil skrining';
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr),320px]">
      <div className="flex flex-col gap-5">
        <HasilHeader
          waktu={model.waktu}
          umur={model.umur}
          jenisKelamin={model.jenisKelamin}
          title={headerTitle}
          onKonsultasiUlang={onKonsultasiUlang}
          onUnduhPdf={onUnduhPdf}
          pdfDisabled={pdfDisabled}
        />
        {model.adaRedFlag ? (
          <DangerBanner redFlags={model.redFlagYa} variant={bannerVariant} />
        ) : null}
        {model.status === 'belum_cukup' ? (
          <BelumCukupCard />
        ) : model.status === 'tumpang_tindih' ? (
          <TumpangTindihContent hasil={model.hasil} />
        ) : (
          <NormalContent hasil={model.hasil} />
        )}
      </div>
      <aside className="flex flex-col gap-4">
        <DisclaimerCard text={model.teksDisclaimer} />
        <RingkasanJawabanCard
          umur={model.umur}
          jenisKelamin={model.jenisKelamin}
          redFlagYaCount={model.redFlagYa.length}
          gejalaDirasakan={model.jawabanTerisi.length}
          gejalaTotal={gejalaTotal}
        />
      </aside>
    </div>
  );
}
