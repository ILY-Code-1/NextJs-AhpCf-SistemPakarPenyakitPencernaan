'use client';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import type { AhpComputed } from '../hooks/useAdminAhp';
import type { AhpStatus } from '@/schemas/shared';

export interface HasilPerhitunganPanelProps {
  readonly computed: AhpComputed | null;
  readonly ahpStatus: AhpStatus;
  readonly saving: boolean;
  readonly gejalaNameLookup: (id: string) => string;
  readonly onSaveDraft: () => void;
  readonly onSavePublish: () => void;
}

function fmt(value: number, digits = 3): string {
  if (!Number.isFinite(value)) return '—';
  return value.toFixed(digits).replace('.', ',');
}

export function HasilPerhitunganPanel({
  computed,
  ahpStatus,
  saving,
  gejalaNameLookup,
  onSaveDraft,
  onSavePublish,
}: HasilPerhitunganPanelProps) {
  if (!computed) {
    return (
      <Card padding="md" title="Hasil perhitungan">
        <p className="text-caption text-text-muted">
          Pilih penyakit dengan 2–10 gejala untuk melihat hasil perhitungan.
        </p>
      </Card>
    );
  }
  const sortedBobot = Object.entries(computed.bobot).sort(([, a], [, b]) => b - a);
  const konsisten = computed.konsisten;
  return (
    <Card padding="md" title="Hasil perhitungan" subtitle="Diperbarui otomatis saat isian berubah">
      <section className="mb-4">
        <p className="mb-2 text-caption-strong text-primary-900">Bobot prioritas</p>
        <ul className="flex flex-col gap-2">
          {sortedBobot.map(([id, bobot]) => (
            <li key={id} className="grid grid-cols-[1fr,96px,48px] items-center gap-2">
              <span className="truncate text-caption text-primary-900">{gejalaNameLookup(id)}</span>
              <ProgressBar value={bobot * 100} size="sm" />
              <span className="text-right text-caption-strong text-primary-900">
                {fmt(bobot)}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <dl className="mb-4 grid grid-cols-2 gap-y-1 text-caption text-primary-900">
        <dt>λmax</dt>
        <dd className="text-right text-caption-strong">{fmt(computed.lambdaMax)}</dd>
        <dt>CI (indeks konsistensi)</dt>
        <dd className="text-right text-caption-strong">{fmt(computed.ci)}</dd>
        <dt>CR (rasio konsistensi)</dt>
        <dd className="text-right text-caption-strong">{fmt(computed.cr)}</dd>
      </dl>
      <p className="mb-3 text-caption text-text-muted">RI (n = {computed.matrix.length}): batas CR ≤ 0,1</p>
      <div className="mb-3">
        {konsisten ? (
          <Badge tone="success">Konsisten (CR ≤ 0,1)</Badge>
        ) : (
          <Badge tone="danger">TIDAK konsisten, revisi</Badge>
        )}
        {ahpStatus === 'kedaluwarsa' && (
          <Badge tone="warning" className="ml-2">
            Kedaluwarsa
          </Badge>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <Button
          variant="primary"
          fullWidth
          onClick={onSavePublish}
          disabled={!konsisten || saving}
        >
          {saving ? 'Menyimpan…' : 'Simpan & Publikasikan'}
        </Button>
        {!konsisten ? (
          <p className="text-caption text-danger">
            Tidak dapat disimpan karena CR &gt; 0,1. Revisi pasangan yang ditandai.
          </p>
        ) : (
          <p className="text-caption text-text-muted">
            Bobot akan dipakai pada konsultasi berikutnya.
          </p>
        )}
        <Button variant="outlined" fullWidth onClick={onSaveDraft} disabled={saving}>
          Simpan sebagai draft
        </Button>
      </div>
    </Card>
  );
}
