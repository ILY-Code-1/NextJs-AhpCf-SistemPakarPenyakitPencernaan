'use client';

import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';

export interface AmbangCardProps {
  readonly batasUmur: number;
  readonly ambangMinimum: number;
  readonly ambangSelisih: number;
  readonly topN: number;
  readonly onChange: (patch: Partial<{
    batasUmur: number;
    ambangMinimum: number;
    ambangSelisih: number;
    topN: number;
  }>) => void;
}

function toInt(value: string, fallback: number): number {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
}

export function AmbangCard({ batasUmur, ambangMinimum, ambangSelisih, topN, onChange }: AmbangCardProps) {
  return (
    <Card padding="lg" title="Batas dan ambang" subtitle="Berlaku untuk alur konsultasi pengguna.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          label="Batas umur minimum"
          type="number"
          suffix="tahun"
          value={String(batasUmur)}
          onChange={(e) => onChange({ batasUmur: toInt(e.currentTarget.value, batasUmur) })}
          helper="Pengguna di bawah batas ini akan diarahkan ke tenaga kesehatan."
        />
        <Input
          label="Ambang minimum"
          type="number"
          suffix="%"
          value={String(ambangMinimum)}
          onChange={(e) => onChange({ ambangMinimum: toInt(e.currentTarget.value, ambangMinimum) })}
          helper="Jika persen teratas < nilai ini → status belum cukup."
        />
        <Input
          label="Ambang selisih"
          type="number"
          suffix="%"
          value={String(ambangSelisih)}
          onChange={(e) => onChange({ ambangSelisih: toInt(e.currentTarget.value, ambangSelisih) })}
          helper="Jika selisih peringkat 1 dan 2 < nilai ini → tumpang tindih."
        />
        <Input
          label="Jumlah hasil teratas"
          type="number"
          value={String(topN)}
          onChange={(e) => onChange({ topN: toInt(e.currentTarget.value, topN) })}
          helper="Jumlah penyakit yang ditampilkan di hasil (biasanya 3)."
        />
      </div>
    </Card>
  );
}
