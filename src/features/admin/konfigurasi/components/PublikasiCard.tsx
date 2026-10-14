'use client';

import { CheckCircle2, Rocket, TriangleAlert } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { SkipReason, SnapshotOutput } from '@/core/snapshot/build-snapshot';

const REASON_LABEL: Record<SkipReason, string> = {
  tidak_aktif: 'Dinonaktifkan',
  ahp_belum_diisi: 'Matriks AHP belum diisi',
  ahp_tidak_konsisten: 'Matriks AHP CR > 0,1',
  ahp_kedaluwarsa: 'Relasi berubah — matriks kedaluwarsa',
};

export interface PublikasiCardProps {
  readonly kbVersion: number;
  readonly publishing: boolean;
  readonly lastPublish: SnapshotOutput | null;
  readonly onPublish: () => void;
}

export function PublikasiCard({ kbVersion, publishing, lastPublish, onPublish }: PublikasiCardProps) {
  return (
    <Card
      padding="lg"
      title="Publikasikan basis pengetahuan"
      subtitle="Pengguna akan melihat perubahan setelah publikasi berhasil."
      actions={
        <Button onClick={onPublish} disabled={publishing} leftIcon={<Rocket className="h-4 w-4" />}>
          {publishing ? 'Memublikasikan…' : 'Publikasikan'}
        </Button>
      }
    >
      <div className="flex items-center gap-2 text-caption text-text-muted">
        <span>Versi KB saat ini:</span>
        <Badge tone="info">v{kbVersion || 0}</Badge>
        {lastPublish ? (
          <>
            <span>·</span>
            <span>Versi terakhir diterbitkan di sesi ini: v{lastPublish.version}</span>
          </>
        ) : null}
      </div>

      {lastPublish ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-card border border-success/40 bg-success-bg/40 p-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <strong className="text-body-strong text-success">
                  Terbit sebagai versi v{lastPublish.version}
                </strong>
                <ul className="text-caption text-primary-900">
                  <li>{lastPublish.penyakit.length} penyakit konsisten</li>
                  <li>{lastPublish.gejala.length} gejala direferensikan</li>
                  <li>{lastPublish.redFlag.length} tanda bahaya aktif</li>
                </ul>
              </div>
            </div>
          </div>
          {lastPublish.skipped.length > 0 ? (
            <div className="rounded-card border border-warning/40 bg-warning-bg/40 p-4">
              <div className="flex items-start gap-3">
                <TriangleAlert className="h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
                <div className="flex flex-col gap-2">
                  <strong className="text-body-strong text-warning">
                    {lastPublish.skipped.length} penyakit dilewati
                  </strong>
                  <ul className="flex flex-col gap-1 text-caption text-primary-900">
                    {lastPublish.skipped.map((s) => (
                      <li key={s.penyakitId}>
                        <strong>{s.nama}</strong> — {REASON_LABEL[s.reason]}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-card border border-border bg-surface-alt p-4 text-caption text-text-muted">
              Tidak ada penyakit yang dilewati.
            </div>
          )}
        </div>
      ) : (
        <p className="mt-4 text-caption text-text-muted">
          Setelah menekan Publikasikan, ringkasan penyakit yang terbit dan yang dilewati akan muncul di sini.
        </p>
      )}
    </Card>
  );
}
