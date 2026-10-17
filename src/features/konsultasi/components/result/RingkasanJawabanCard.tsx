'use client';

import { Card } from '@/components/ui/Card';
import { formatJenisKelamin, formatUmur } from '@/lib/format';
import type { JenisKelamin } from '@/schemas/shared';

export interface RingkasanJawabanCardProps {
  readonly umur: number;
  readonly jenisKelamin: JenisKelamin;
  readonly lamaKeluhanHari: number | null;
  readonly redFlagYaCount: number;
  readonly gejalaDirasakan: number;
  readonly gejalaTotal: number;
}

export function RingkasanJawabanCard({
  umur,
  jenisKelamin,
  lamaKeluhanHari,
  redFlagYaCount,
  gejalaDirasakan,
  gejalaTotal,
}: RingkasanJawabanCardProps) {
  return (
    <Card padding="md" title="Ringkasan jawaban">
      <dl className="flex flex-col gap-3">
        <Row label="Umur" value={formatUmur(umur)} />
        <Row label="Jenis kelamin" value={formatJenisKelamin(jenisKelamin)} />
        {lamaKeluhanHari !== null ? (
          <Row label="Lama keluhan" value={`${lamaKeluhanHari} hari`} />
        ) : null}
        <Row
          label="Tanda bahaya"
          value={redFlagYaCount > 0 ? `${redFlagYaCount} dijawab Ya` : 'Tidak ada'}
          tone={redFlagYaCount > 0 ? 'danger' : 'default'}
        />
        <Row label="Gejala dirasakan" value={`${gejalaDirasakan} dari ${gejalaTotal}`} />
      </dl>
    </Card>
  );
}

function Row({
  label,
  value,
  tone = 'default',
}: {
  readonly label: string;
  readonly value: string;
  readonly tone?: 'default' | 'danger';
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-caption text-text-muted">{label}</dt>
      <dd
        className={
          tone === 'danger'
            ? 'text-caption-strong text-danger'
            : 'text-caption-strong text-primary-900'
        }
      >
        {value}
      </dd>
    </div>
  );
}
