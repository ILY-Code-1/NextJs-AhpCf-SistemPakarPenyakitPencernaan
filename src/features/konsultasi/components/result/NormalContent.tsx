'use client';

import Image from 'next/image';
import { Lightbulb } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { getPenyakitIllustrasi } from '@/features/penyakit/illustrasi';
import type { ReportHasilItem } from '@/pdf/report-model';
import { cn } from '@/lib/cn';

export interface NormalContentProps {
  readonly hasil: readonly ReportHasilItem[];
}

export function NormalContent({ hasil }: NormalContentProps) {
  const top1 = hasil[0];
  const rest = hasil.slice(1);
  if (!top1) return null;
  const top1Ilustrasi = getPenyakitIllustrasi(top1.penyakitId, top1.penyakitNama);
  return (
    <>
      <Card padding="lg" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="info">Peringkat 1</Badge>
          <span className="text-caption text-text-muted">Dugaan paling sesuai</span>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          {top1Ilustrasi ? (
            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-control bg-primary-50">
              <Image
                src={top1Ilustrasi}
                alt=""
                aria-hidden="true"
                width={112}
                height={112}
                className="h-24 w-24 object-contain"
              />
            </div>
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <h2 className="text-title text-primary-900">{top1.penyakitNama}</h2>
            <p className="text-body-strong text-primary-900">
              Tingkat keyakinan sistem: {Math.round(top1.persen)}%
            </p>
            <ProgressBar value={top1.persen} />
          </div>
        </div>
        {top1.deskripsi ? (
          <p className="text-base text-text-muted">{top1.deskripsi}</p>
        ) : null}
        {top1.catatanHasil ? (
          <p className="rounded-control border border-border bg-surface-alt px-3 py-2 text-caption text-primary-900">
            <strong>Catatan:</strong> {top1.catatanHasil}
          </p>
        ) : null}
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
      </Card>
      {rest.length > 0 ? (
        <div className={cn('grid gap-3', rest.length >= 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-1')}>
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
        </div>
      ) : null}
    </>
  );
}
