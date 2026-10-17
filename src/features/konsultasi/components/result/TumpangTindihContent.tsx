'use client';

import { Lightbulb } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Banner } from '@/components/ui/Banner';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import type { ReportHasilItem } from '@/pdf/report-model';

export interface TumpangTindihContentProps {
  readonly hasil: readonly ReportHasilItem[];
}

export function TumpangTindihContent({ hasil }: TumpangTindihContentProps) {
  const top1 = hasil[0];
  const top2 = hasil[1];
  const rest = hasil.slice(2);
  if (!top1 || !top2) return null;
  const selisih = Math.abs(Math.round(top1.persen) - Math.round(top2.persen));

  return (
    <>
      <Banner tone="info" title="Gejala tumpang tindih">
        Tingkat keyakinan <strong>{top1.penyakitNama}</strong> dan <strong>{top2.penyakitNama}</strong>{' '}
        hanya berselisih {selisih}%. Gejala Anda cocok dengan keduanya, jadi sampaikan kedua
        kemungkinan ini saat berkonsultasi dengan dokter.
      </Banner>
      <div className="grid gap-3 sm:grid-cols-2">
        {[top1, top2].map((h) => (
          <Card key={h.penyakitId} padding="md" className="flex flex-col gap-3">
            <Badge tone="info" className="w-fit">
              Teratas
            </Badge>
            <h3 className="text-subtitle text-primary-900">{h.penyakitNama}</h3>
            <p className="text-caption text-text-muted">
              Tingkat keyakinan sistem: {Math.round(h.persen)}%
            </p>
            <ProgressBar value={h.persen} size="sm" />
            {h.deskripsi ? (
              <p className="text-caption text-text-muted">{h.deskripsi}</p>
            ) : null}
            {h.catatanHasil ? (
              <p className="text-caption text-text-muted">
                <strong>Catatan:</strong> {h.catatanHasil}
              </p>
            ) : null}
          </Card>
        ))}
      </div>
      {top1.saranLines.length > 0 ? (
        <aside className="flex flex-col gap-2 rounded-card border border-primary-300/60 bg-primary-50 p-4">
          <p className="flex items-center gap-2 text-caption-strong text-primary-700">
            <Lightbulb className="h-4 w-4" strokeWidth={1.75} /> Saran penanganan awal
          </p>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-base text-primary-900">
            {top1.saranLines.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </aside>
      ) : null}
      {rest.map((h) => (
        <Card key={h.penyakitId} padding="md" className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-body-strong text-primary-900">{h.penyakitNama}</h3>
            <Badge tone="muted">Peringkat {h.peringkat}</Badge>
          </div>
          <p className="text-caption text-text-muted">
            Tingkat keyakinan sistem: {Math.round(h.persen)}%
          </p>
          <ProgressBar value={h.persen} size="sm" />
          {h.catatanHasil ? (
            <p className="text-caption text-text-muted">
              <strong>Catatan:</strong> {h.catatanHasil}
            </p>
          ) : null}
        </Card>
      ))}
    </>
  );
}
