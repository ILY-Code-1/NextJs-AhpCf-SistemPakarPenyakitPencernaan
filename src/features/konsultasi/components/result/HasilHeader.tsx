'use client';

import { Download, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { formatDateTime, formatJenisKelamin, formatUmur } from '@/lib/format';
import type { JenisKelamin } from '@/schemas/shared';

export interface HasilHeaderProps {
  readonly waktu: Date;
  readonly umur: number;
  readonly jenisKelamin: JenisKelamin;
  readonly title?: string;
  readonly onKonsultasiUlang?: () => void;
  readonly onUnduhPdf?: () => void;
  readonly pdfDisabled?: boolean;
}

export function HasilHeader({
  waktu,
  umur,
  jenisKelamin,
  title = 'Hasil skrining',
  onKonsultasiUlang,
  onUnduhPdf,
  pdfDisabled = false,
}: HasilHeaderProps) {
  return (
    <header className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="text-title text-primary-900">{title}</h1>
        <p className="text-caption text-text-muted">
          {formatDateTime(waktu)} · {formatUmur(umur)} · {formatJenisKelamin(jenisKelamin)}
        </p>
      </div>
      <div className="flex gap-2">
        <Button
          variant="outlined"
          leftIcon={<RotateCw className="h-4 w-4" strokeWidth={1.75} />}
          onClick={onKonsultasiUlang}
        >
          Konsultasi Ulang
        </Button>
        <Button
          variant="primary"
          leftIcon={<Download className="h-4 w-4" strokeWidth={1.75} />}
          onClick={onUnduhPdf}
          disabled={pdfDisabled}
        >
          Unduh PDF
        </Button>
      </div>
    </header>
  );
}
