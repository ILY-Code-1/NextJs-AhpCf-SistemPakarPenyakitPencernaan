'use client';

import { MapPin, ShieldAlert } from 'lucide-react';
import type { ReportRedFlagItem } from '@/pdf/report-model';

export interface DangerBannerProps {
  readonly redFlags: readonly ReportRedFlagItem[];
  readonly variant?: 'compact' | 'prominent';
}

export function DangerBanner({ redFlags, variant = 'compact' }: DangerBannerProps) {
  if (redFlags.length === 0) return null;
  if (variant === 'compact') {
    return (
      <div
        role="alert"
        className="flex gap-3 rounded-card border border-danger/40 bg-danger-bg/60 p-4 text-danger"
      >
        <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <p className="text-body-strong">Segera ke fasilitas kesehatan</p>
          <p className="text-base leading-6">
            Anda menjawab Ya pada tanda bahaya:
            {' '}
            <strong>{redFlags.map((r) => r.pertanyaanAwam).join('; ')}</strong>.
            {' '}Hasil di bawah tetap ditampilkan sebagai informasi.
          </p>
        </div>
      </div>
    );
  }
  return (
    <div
      role="alert"
      className="flex flex-col gap-4 rounded-card border-2 border-danger/60 bg-danger-bg/50 p-5"
    >
      <div className="flex gap-3 text-danger">
        <ShieldAlert className="h-6 w-6 shrink-0" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <p className="text-subtitle">Segera ke fasilitas kesehatan</p>
          <p className="text-base leading-6">
            Gejala ini dapat menandakan kondisi yang perlu ditangani segera. Jangan menunggu hasil
            skrining untuk mencari pertolongan.
          </p>
        </div>
      </div>
      <div className="rounded-card border border-danger/40 bg-surface p-4">
        <p className="text-caption-strong text-danger">Anda menjawab Ya pada:</p>
        <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-base text-primary-900">
          {redFlags.map((rf) => (
            <li key={rf.id}>{rf.pertanyaanAwam}</li>
          ))}
        </ul>
      </div>
      <a
        href="https://maps.google.com/?q=puskesmas+terdekat"
        target="_blank"
        rel="noreferrer"
        className="inline-flex h-12 w-fit items-center justify-center gap-2 rounded-control bg-danger px-4 text-base font-semibold text-white hover:brightness-95"
      >
        <MapPin className="h-4 w-4" strokeWidth={1.75} /> Cari fasilitas kesehatan terdekat
      </a>
    </div>
  );
}
