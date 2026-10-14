'use client';

import { ChevronRight, Download } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Table, TBody, Td, Th, THead, Tr } from '@/components/ui/Table';
import { downloadCsv, toCsv } from '@/lib/csv';
import { formatDateTime, formatJenisKelamin, formatUmur, toDate } from '@/lib/format';
import { EMPTY_FILTERS, useAdminRiwayat } from '@/features/admin/riwayat/hooks/useAdminRiwayat';
import { RiwayatDetailDrawer } from '@/features/admin/riwayat/components/RiwayatDetailDrawer';
import type { KonsultasiWithId } from '@/schemas/konsultasi';
import type { JenisKelamin } from '@/schemas/shared';

export default function AdminRiwayatPage() {
  const r = useAdminRiwayat();
  const [draft, setDraft] = useState(EMPTY_FILTERS);
  const [target, setTarget] = useState<KonsultasiWithId | null>(null);
  const [open, setOpen] = useState(false);

  const totalShown = r.items.length;

  function exportCsv() {
    const header = [
      'ID',
      'Waktu',
      'Umur',
      'Jenis kelamin',
      'KB versi',
      'Mode CF',
      'Status',
      'Jumlah tanda bahaya Ya',
      'Peringkat 1',
      'Persen 1',
      'Peringkat 2',
      'Persen 2',
      'Peringkat 3',
      'Persen 3',
    ];
    const rows = r.items.map((k) => [
      k.id,
      formatDateTime(toDate(k.waktu)),
      k.umur,
      formatJenisKelamin(k.jenisKelamin),
      k.kbVersion,
      k.cfMode,
      k.status,
      k.redFlagYa.length,
      k.hasil[0]?.penyakitNama ?? '',
      k.hasil[0]?.persen.toFixed(2) ?? '',
      k.hasil[1]?.penyakitNama ?? '',
      k.hasil[1]?.persen.toFixed(2) ?? '',
      k.hasil[2]?.penyakitNama ?? '',
      k.hasil[2]?.persen.toFixed(2) ?? '',
    ]);
    const csv = toCsv(header, rows);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsv(`riwayat-${stamp}.csv`, csv);
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-title text-primary-900">Riwayat konsultasi</h1>
          <p className="text-caption text-text-muted">Data anonim, tanpa nama pengguna.</p>
        </div>
        <Button variant="outlined" onClick={exportCsv} leftIcon={<Download className="h-4 w-4" />}>
          Ekspor CSV
        </Button>
      </header>

      <section className="flex flex-wrap items-end gap-3 rounded-card border border-border bg-surface p-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="jk" className="text-caption-strong text-primary-900">
            Jenis kelamin
          </label>
          <select
            id="jk"
            value={draft.jenisKelamin ?? ''}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                jenisKelamin: (e.currentTarget.value || null) as JenisKelamin | null,
              }))
            }
            className="h-11 rounded-control border border-border bg-surface px-3 text-base text-primary-900 outline-none focus:border-primary-700"
          >
            <option value="">Semua</option>
            <option value="L">Laki-laki</option>
            <option value="P">Perempuan</option>
            <option value="T">Tidak menyebutkan</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="flag" className="text-caption-strong text-primary-900">
            Tanda bahaya
          </label>
          <select
            id="flag"
            value={draft.adaRedFlag === null ? '' : String(draft.adaRedFlag)}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                adaRedFlag: e.currentTarget.value === '' ? null : e.currentTarget.value === 'true',
              }))
            }
            className="h-11 rounded-control border border-border bg-surface px-3 text-base text-primary-900 outline-none focus:border-primary-700"
          >
            <option value="">Semua</option>
            <option value="true">Ada tanda bahaya</option>
            <option value="false">Tidak ada</option>
          </select>
        </div>
        <div className="flex gap-2 self-end">
          <Button onClick={() => r.setFilters(draft)}>Terapkan</Button>
          <Button
            variant="text"
            onClick={() => {
              setDraft(EMPTY_FILTERS);
              r.resetFilters();
            }}
          >
            Atur ulang
          </Button>
        </div>
      </section>

      {r.error ? (
        <p role="alert" className="rounded-control border border-danger/40 bg-danger-bg/40 px-4 py-2 text-caption text-danger">
          {r.error}
        </p>
      ) : null}

      {r.loading ? (
        <p className="text-caption text-text-muted">Memuat riwayat…</p>
      ) : r.items.length === 0 ? (
        <p className="rounded-card border border-dashed border-border bg-surface p-6 text-center text-caption text-text-muted">
          Tidak ada data yang cocok dengan filter.
        </p>
      ) : (
        <>
          <Table>
            <THead>
              <Tr>
                <Th>Waktu</Th>
                <Th className="w-20">Umur</Th>
                <Th className="w-28">JK</Th>
                <Th>Penyakit teratas</Th>
                <Th className="w-56">Tingkat keyakinan</Th>
                <Th className="w-8" />
              </Tr>
            </THead>
            <TBody>
              {r.items.map((item) => {
                const top = item.hasil[0];
                return (
                  <Tr
                    key={item.id}
                    onClick={() => {
                      setTarget(item);
                      setOpen(true);
                    }}
                    className="cursor-pointer"
                  >
                    <Td>{formatDateTime(toDate(item.waktu))}</Td>
                    <Td>{formatUmur(item.umur)}</Td>
                    <Td>{formatJenisKelamin(item.jenisKelamin)}</Td>
                    <Td>
                      {top ? top.penyakitNama : <span className="text-text-muted">Indikasi belum cukup</span>}
                    </Td>
                    <Td>
                      {top ? (
                        <div className="flex items-center gap-2">
                          <ProgressBar value={top.persen} size="sm" className="flex-1" />
                          <span className="text-caption-strong text-primary-900">
                            {Math.round(top.persen)}%
                          </span>
                        </div>
                      ) : (
                        <span className="text-caption text-text-muted">—</span>
                      )}
                    </Td>
                    <Td>
                      <ChevronRight className="h-4 w-4 text-text-muted" />
                    </Td>
                  </Tr>
                );
              })}
            </TBody>
          </Table>
          <div className="flex items-center justify-between">
            <p className="text-caption text-text-muted">Menampilkan {totalShown} konsultasi</p>
            {r.hasMore ? (
              <Button variant="outlined" onClick={() => void r.loadMore()} disabled={r.loadingMore}>
                {r.loadingMore ? 'Memuat…' : 'Muat 20 lagi'}
              </Button>
            ) : null}
          </div>
        </>
      )}

      <RiwayatDetailDrawer open={open} onClose={() => setOpen(false)} target={target} />
    </div>
  );
}
