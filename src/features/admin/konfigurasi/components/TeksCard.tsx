'use client';

import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Toggle } from '@/components/ui/Toggle';

export interface TeksCardProps {
  readonly teksDisclaimer: string;
  readonly teksTandaBahaya: string;
  readonly teksPeringatanUmur: string;
  readonly teksPeringatanLama: string;
  readonly tanyaLamaKeluhan: boolean;
  readonly batasLamaKeluhanHari: number | null;
  readonly onChange: (patch: Partial<{
    teksDisclaimer: string;
    teksTandaBahaya: string;
    teksPeringatanUmur: string;
    teksPeringatanLama: string;
    tanyaLamaKeluhan: boolean;
    batasLamaKeluhanHari: number | null;
  }>) => void;
}

function toIntOrNull(value: string, fallback: number | null): number | null {
  if (value.trim() === '') return null;
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
}

export function TeksCard({
  teksDisclaimer,
  teksTandaBahaya,
  teksPeringatanUmur,
  teksPeringatanLama,
  tanyaLamaKeluhan,
  batasLamaKeluhanHari,
  onChange,
}: TeksCardProps) {
  return (
    <Card
      padding="lg"
      title="Teks sistem"
      subtitle="Teks yang ditampilkan ke pengguna pada alur konsultasi dan PDF."
    >
      <div className="flex flex-col gap-4">
        <Textarea
          label="Teks disclaimer"
          rows={4}
          value={teksDisclaimer}
          onChange={(e) => onChange({ teksDisclaimer: e.currentTarget.value })}
          helper="Muncul di halaman hasil dan PDF di bawah bagian 'Bukan diagnosis medis'."
        />
        <Textarea
          label="Teks tanda bahaya"
          rows={3}
          value={teksTandaBahaya}
          onChange={(e) => onChange({ teksTandaBahaya: e.currentTarget.value })}
          helper="Muncul di banner halaman hasil bila pengguna menjawab Ya pada tanda bahaya."
        />
        <Textarea
          label="Teks peringatan umur"
          rows={3}
          value={teksPeringatanUmur}
          onChange={(e) => onChange({ teksPeringatanUmur: e.currentTarget.value })}
          helper="Muncul di halaman hasil + PDF saat umur pengguna ≥ ambang 'Umur waspada' di atas."
        />
        <Textarea
          label="Teks peringatan lama keluhan"
          rows={3}
          value={teksPeringatanLama}
          onChange={(e) => onChange({ teksPeringatanLama: e.currentTarget.value })}
          helper="Muncul di halaman hasil + PDF saat lama keluhan pengguna ≥ ambang 'Batas lama keluhan'."
        />
        <div className="flex items-center justify-between gap-3 rounded-control border border-border p-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-caption-strong text-primary-900">
              Tanya lama keluhan di data diri
            </span>
            <span className="text-caption text-text-muted">
              Fitur opsional. Jawaban disimpan sebagai metadata pada dokumen konsultasi.
            </span>
          </div>
          <Toggle
            checked={tanyaLamaKeluhan}
            onCheckedChange={(next) => onChange({ tanyaLamaKeluhan: next })}
            label="Aktifkan pertanyaan lama keluhan"
          />
        </div>
        {tanyaLamaKeluhan ? (
          <Input
            label="Batas lama keluhan"
            type="number"
            suffix="hari"
            value={batasLamaKeluhanHari !== null ? String(batasLamaKeluhanHari) : ''}
            onChange={(e) =>
              onChange({ batasLamaKeluhanHari: toIntOrNull(e.currentTarget.value, batasLamaKeluhanHari) })
            }
            helper="Jawaban melebihi atau sama dengan nilai ini akan memunculkan peringatan di hasil."
          />
        ) : null}
      </div>
    </Card>
  );
}
