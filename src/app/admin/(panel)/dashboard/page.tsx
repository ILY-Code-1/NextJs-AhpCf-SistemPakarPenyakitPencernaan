'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { useMemo } from 'react';
import { TealVerticalBar } from '@/components/charts/TealVerticalBar';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Table, TBody, Td, Th, THead, Tr } from '@/components/ui/Table';
import { formatDateTime, formatJenisKelamin, formatUmur, toDate } from '@/lib/format';
import { useKonsultasiAggregates } from '@/features/admin/laporan/hooks/useKonsultasiAggregates';

const WEEKDAY = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'] as const;

function last7DaysBar(items: ReturnType<typeof useKonsultasiAggregates>['data']) {
  if (!items) return [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const bins = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - i));
    return { date: d, label: `${WEEKDAY[d.getDay()]} ${d.getDate()}`, value: 0 };
  });
  const earliest = bins[0]?.date ?? today;
  for (const item of items.sample) {
    if (item.waktu < earliest) continue;
    const idx = Math.floor((item.waktu.getTime() - earliest.getTime()) / 86_400_000);
    if (idx >= 0 && idx < 7) {
      const bin = bins[idx];
      if (bin) bin.value += 1;
    }
  }
  return bins.map(({ label, value }) => ({ label, value }));
}

export default function AdminDashboardPage() {
  const agg = useKonsultasiAggregates();
  const barData = useMemo(() => last7DaysBar(agg.data), [agg.data]);

  if (agg.loading) {
    return <p className="text-caption text-text-muted">Memuat data…</p>;
  }
  if (agg.error) {
    return (
      <p role="alert" className="rounded-control border border-danger/40 bg-danger-bg/40 px-4 py-2 text-caption text-danger">
        {agg.error}
      </p>
    );
  }

  const data = agg.data!;
  const totalPenyakit = data.penyakit.length;
  const siapPenyakit = data.penyakit.filter((p) => p.aktif && p.ahpStatus === 'konsisten').length;
  const terbaru = [...data.sample]
    .sort((a, b) => b.waktu.getTime() - a.waktu.getTime())
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="text-title text-primary-900">Dashboard</h1>
        <p className="text-caption text-text-muted">
          Ringkasan konsultasi dan status matriks AHP.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi title="Total konsultasi" value={String(data.kpis.total)} subtitle={`Dari ${data.sample.length} sampel`} />
        <Kpi
          title="Penyakit terbanyak"
          value={data.penyakitTerbanyak?.nama ?? '—'}
          subtitle={data.penyakitTerbanyak ? `${data.penyakitTerbanyak.count} konsultasi` : 'Belum ada data'}
        />
        <Kpi
          title="Rata-rata umur"
          value={data.rataRataUmur ? `${Math.round(data.rataRataUmur)} th` : '—'}
          subtitle={`${data.sample.length} konsultasi`}
        />
        <Kpi
          title="Penyakit siap"
          value={`${siapPenyakit} dari ${totalPenyakit}`}
          subtitle="AHP konsisten"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr,1fr]">
        <Card title="Konsultasi 7 hari terakhir" padding="md">
          <TealVerticalBar data={barData} ariaLabel="Jumlah konsultasi per hari" />
        </Card>
        <Card title="Matriks AHP per penyakit" padding="md">
          <ul className="flex flex-col gap-2">
            {data.penyakit.length === 0 ? (
              <li className="text-caption text-text-muted">Belum ada penyakit.</li>
            ) : (
              data.penyakit.slice(0, 8).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 rounded-control border border-border px-3 py-2">
                  <span className="truncate text-base text-primary-900">{p.nama}</span>
                  <Badge
                    tone={
                      p.ahpStatus === 'konsisten'
                        ? 'success'
                        : p.ahpStatus === 'tidak_konsisten'
                          ? 'danger'
                          : p.ahpStatus === 'kedaluwarsa'
                            ? 'warning'
                            : 'muted'
                    }
                  >
                    {p.ahpStatus.replace('_', ' ')}
                  </Badge>
                </li>
              ))
            )}
          </ul>
          <Link
            href="/admin/ahp"
            className="mt-3 inline-flex items-center gap-1 text-caption-strong text-primary-700 hover:underline"
          >
            Buka Matriks AHP <ChevronRight className="h-4 w-4" />
          </Link>
        </Card>
      </div>

      <Card
        title="Konsultasi terbaru"
        padding="md"
        actions={
          <Link href="/admin/riwayat" className="text-caption-strong text-primary-700 hover:underline">
            Lihat semua riwayat
          </Link>
        }
      >
        {terbaru.length === 0 ? (
          <p className="text-caption text-text-muted">Belum ada konsultasi tersimpan.</p>
        ) : (
          <Table>
            <THead>
              <Tr>
                <Th>Waktu</Th>
                <Th className="w-20">Umur</Th>
                <Th className="w-28">Jenis kelamin</Th>
                <Th>Penyakit teratas</Th>
                <Th className="w-40">Tingkat keyakinan</Th>
              </Tr>
            </THead>
            <TBody>
              {terbaru.map((item, i) => {
                const top = item.hasil[0];
                return (
                  <Tr key={i}>
                    <Td>{formatDateTime(item.waktu)}</Td>
                    <Td>{formatUmur(item.umur)}</Td>
                    <Td>{formatJenisKelamin(item.jenisKelamin)}</Td>
                    <Td>{top ? top.penyakitNama : 'Indikasi belum cukup'}</Td>
                    <Td>
                      {top ? (
                        <div className="flex items-center gap-2">
                          <ProgressBar value={top.persen} size="sm" className="flex-1" />
                          <span className="text-caption-strong text-primary-900">{Math.round(top.persen)}%</span>
                        </div>
                      ) : (
                        <span className="text-caption text-text-muted">—</span>
                      )}
                    </Td>
                  </Tr>
                );
              })}
            </TBody>
          </Table>
        )}
      </Card>
    </div>
  );
}

function Kpi({ title, value, subtitle }: { title: string; value: string; subtitle?: string }) {
  return (
    <Card padding="md" className="flex flex-col gap-1">
      <p className="text-caption text-text-muted">{title}</p>
      <p className="text-subtitle text-primary-900">{value}</p>
      {subtitle ? <p className="text-caption text-text-muted">{subtitle}</p> : null}
    </Card>
  );
}
