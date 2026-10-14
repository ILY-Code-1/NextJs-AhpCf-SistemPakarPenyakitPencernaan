'use client';

import { Download } from 'lucide-react';
import { HorizontalBarList } from '@/components/charts/HorizontalBarList';
import { TealDonutChart } from '@/components/charts/TealDonutChart';
import { TealLineChart } from '@/components/charts/TealLineChart';
import { TealVerticalBar } from '@/components/charts/TealVerticalBar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { downloadCsv, toCsv } from '@/lib/csv';
import { useKonsultasiAggregates } from '@/features/admin/laporan/hooks/useKonsultasiAggregates';

export default function AdminLaporanPage() {
  const agg = useKonsultasiAggregates();

  function exportLaporan() {
    if (!agg.data) return;
    const header = ['Kategori', 'Label', 'Nilai'];
    const rows: Array<[string, string, string | number]> = [];
    rows.push(['KPI', 'Total konsultasi', agg.data.kpis.total]);
    rows.push(['KPI', 'Dengan tanda bahaya', agg.data.kpis.denganTandaBahaya]);
    rows.push(['KPI', 'Indikasi belum cukup', agg.data.kpis.belumCukup]);
    rows.push([
      'KPI',
      'Rata-rata keyakinan teratas (%)',
      agg.data.kpis.rataRataTeratasPersen.toFixed(2),
    ]);
    for (const r of agg.data.rasioJk) {
      rows.push(['Rasio JK', r.label, r.count]);
    }
    for (const b of agg.data.kelompokUmur) {
      rows.push(['Kelompok umur', b.label, b.value]);
    }
    for (const b of agg.data.distribusiPenyakit) {
      rows.push(['Distribusi peringkat 1', b.label, b.value]);
    }
    for (const t of agg.data.tren) {
      rows.push(['Tren per minggu', t.weekLabel, t.count]);
    }
    const csv = toCsv(header, rows);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsv(`laporan-insight-${stamp}.csv`, csv);
  }

  if (agg.loading) {
    return <p className="text-caption text-text-muted">Memuat laporan…</p>;
  }
  if (agg.error) {
    return (
      <p role="alert" className="rounded-control border border-danger/40 bg-danger-bg/40 px-4 py-2 text-caption text-danger">
        {agg.error}
      </p>
    );
  }
  const data = agg.data!;
  const rasioData = data.rasioJk.map((r) => ({ key: r.key, label: r.label, value: r.count }));

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-title text-primary-900">Laporan insight</h1>
          <p className="text-caption text-text-muted">
            Distribusi penyakit, rasio jenis kelamin, kelompok umur, dan tren mingguan.
          </p>
        </div>
        <Button variant="outlined" onClick={exportLaporan} leftIcon={<Download className="h-4 w-4" />}>
          Unduh laporan
        </Button>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard title="Total konsultasi" value={String(data.kpis.total)} />
        <KpiCard
          title="Dengan tanda bahaya"
          value={String(data.kpis.denganTandaBahaya)}
          subtitle={
            data.kpis.total > 0
              ? `${((data.kpis.denganTandaBahaya / data.kpis.total) * 100).toFixed(1).replace('.', ',')}% dari total`
              : undefined
          }
        />
        <KpiCard
          title="Indikasi belum cukup"
          value={String(data.kpis.belumCukup)}
          subtitle={
            data.kpis.total > 0
              ? `${((data.kpis.belumCukup / data.kpis.total) * 100).toFixed(1).replace('.', ',')}% dari total`
              : undefined
          }
        />
        <KpiCard
          title="Rata-rata keyakinan teratas"
          value={`${data.kpis.rataRataTeratasPersen.toFixed(0)}%`}
          subtitle="Untuk hasil dengan peringkat 1"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Distribusi penyakit teratas" subtitle="Jumlah konsultasi per hasil peringkat 1" padding="md">
          {data.distribusiPenyakit.length === 0 ? (
            <p className="text-caption text-text-muted">Belum ada data.</p>
          ) : (
            <HorizontalBarList items={[...data.distribusiPenyakit]} />
          )}
        </Card>
        <Card title="Rasio jenis kelamin" padding="md">
          {rasioData.every((r) => r.value === 0) ? (
            <p className="text-caption text-text-muted">Belum ada data.</p>
          ) : (
            <>
              <TealDonutChart data={rasioData} centerLabel="konsultasi" centerValue={String(data.kpis.total)} />
              <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-caption text-primary-900">
                {data.rasioJk.map((r) => (
                  <li key={r.key} className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-primary-700" aria-hidden="true" />
                    {r.label}
                    <span className="text-text-muted">
                      · {(r.ratio * 100).toFixed(0)}% · {r.count}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Kelompok umur" subtitle="Jumlah konsultasi per rentang umur" padding="md">
          <TealVerticalBar
            data={data.kelompokUmur.map((b) => ({ label: b.label, value: b.value }))}
            ariaLabel="Distribusi kelompok umur"
          />
        </Card>
        <Card title="Tren konsultasi per minggu" subtitle="Minggu dimulai hari Senin" padding="md">
          {data.tren.length === 0 ? (
            <p className="text-caption text-text-muted">Belum ada data.</p>
          ) : (
            <TealLineChart
              data={data.tren.map((t) => ({ label: t.weekLabel, value: t.count }))}
              ariaLabel="Tren per minggu"
            />
          )}
        </Card>
      </div>
    </div>
  );
}

function KpiCard({ title, value, subtitle }: { title: string; value: string; subtitle?: string }) {
  return (
    <Card padding="md" className="flex flex-col gap-1">
      <p className="text-caption text-text-muted">{title}</p>
      <p className="text-subtitle text-primary-900">{value}</p>
      {subtitle ? <p className="text-caption text-text-muted">{subtitle}</p> : null}
    </Card>
  );
}
