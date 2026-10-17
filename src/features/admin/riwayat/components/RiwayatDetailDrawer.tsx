'use client';

import { Badge } from '@/components/ui/Badge';
import { Drawer } from '@/components/ui/Drawer';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatDateTime, formatJenisKelamin, formatUmur, toDate } from '@/lib/format';
import type { KonsultasiWithId } from '@/schemas/konsultasi';

export interface RiwayatDetailDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly target: KonsultasiWithId | null;
  readonly gejalaNameLookup?: (id: string) => string;
}

const STATUS_LABEL = {
  ok: 'Normal',
  belum_cukup: 'Indikasi belum cukup',
  tumpang_tindih: 'Tumpang tindih',
} as const;

export function RiwayatDetailDrawer({ open, onClose, target, gejalaNameLookup }: RiwayatDetailDrawerProps) {
  if (!target) return <Drawer open={open} onClose={onClose} title="Detail konsultasi">{null}</Drawer>;
  const waktu = toDate(target.waktu);
  const nameOf = (id: string) => (gejalaNameLookup ? gejalaNameLookup(id) : id);
  const entries = Object.entries(target.jawabanGejala).sort(([a], [b]) => a.localeCompare(b));
  return (
    <Drawer open={open} onClose={onClose} title="Detail konsultasi">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <p className="text-caption text-text-muted">
            {formatDateTime(waktu)} · ID {target.id}
          </p>
          <p className="text-caption">
            KB versi {target.kbVersion} · Mode {target.cfMode}
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-3 text-base">
          <div>
            <dt className="text-caption text-text-muted">Umur</dt>
            <dd className="text-body-strong text-primary-900">{formatUmur(target.umur)}</dd>
          </div>
          <div>
            <dt className="text-caption text-text-muted">Jenis kelamin</dt>
            <dd className="text-body-strong text-primary-900">
              {formatJenisKelamin(target.jenisKelamin)}
            </dd>
          </div>
          <div>
            <dt className="text-caption text-text-muted">Lama keluhan</dt>
            <dd className="text-body-strong text-primary-900">
              {target.lamaKeluhanHari !== null ? `${target.lamaKeluhanHari} hari` : '—'}
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-caption text-text-muted">Tanda bahaya</dt>
            <dd className={target.adaRedFlag ? 'text-body-strong text-danger' : 'text-body-strong text-primary-900'}>
              {target.adaRedFlag ? `${target.redFlagYa.length} dijawab Ya` : 'Tidak ada'}
            </dd>
          </div>
        </dl>

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-caption-strong text-primary-900">Hasil</h3>
            <Badge tone={target.status === 'ok' ? 'success' : target.status === 'tumpang_tindih' ? 'warning' : 'muted'}>
              {STATUS_LABEL[target.status]}
            </Badge>
          </div>
          {target.hasil.length === 0 ? (
            <p className="text-caption text-text-muted">Tidak ada peringkat (belum cukup).</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {target.hasil.map((h, i) => (
                <li key={h.penyakitId} className="flex flex-col gap-1 rounded-control border border-border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-base text-primary-900">
                      {i + 1}. {h.penyakitNama}
                    </strong>
                    <span className="text-caption-strong text-primary-900">{Math.round(h.persen)}%</span>
                  </div>
                  <ProgressBar value={h.persen} size="sm" />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="flex flex-col gap-2">
          <h3 className="text-caption-strong text-primary-900">Jawaban per gejala</h3>
          {entries.length === 0 ? (
            <p className="text-caption text-text-muted">Tidak ada jawaban selain &quot;Tidak&quot;.</p>
          ) : (
            <ul className="flex flex-col gap-1 text-caption">
              {entries.map(([id, v]) => (
                <li key={id} className="flex items-center justify-between gap-2 rounded-control border border-border px-3 py-1.5">
                  <span className="text-primary-900">{nameOf(id)}</span>
                  <span className="text-caption-strong text-primary-900">{v.toFixed(1).replace('.', ',')}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {target.diagnosisDokter ? (
          <section className="flex flex-col gap-1 rounded-control border border-primary-300 bg-primary-50 p-3">
            <h3 className="text-caption-strong text-primary-700">Diagnosis dokter</h3>
            <p className="text-base text-primary-900">{target.diagnosisDokter}</p>
          </section>
        ) : null}
      </div>
    </Drawer>
  );
}
