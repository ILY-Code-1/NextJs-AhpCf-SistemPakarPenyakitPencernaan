'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { downloadReport } from '@/pdf/build-report';
import { buildReportModel } from '@/pdf/report-model';
import { ResultView } from '@/features/konsultasi/components/ResultView';
import { useKonsultasiResult } from '@/features/konsultasi/hooks/useKonsultasiResult';
import { useKonsultasi } from '@/features/konsultasi/state/KonsultasiProvider';

export default function HasilPage() {
  const router = useRouter();
  const { reset } = useKonsultasi();
  const r = useKonsultasiResult();

  useEffect(() => {
    if (r.phase === 'hydrating') return;
    if (r.state.umur === null || !r.state.jenisKelamin) {
      router.replace('/konsultasi/data-diri');
    }
  }, [r.phase, r.state.umur, r.state.jenisKelamin, router]);

  const model = useMemo(() => {
    if (!r.kb || !r.result || !r.waktu || r.state.umur === null || !r.state.jenisKelamin) {
      return null;
    }
    return buildReportModel({
      waktu: r.waktu,
      umur: r.state.umur,
      jenisKelamin: r.state.jenisKelamin,
      lamaKeluhanHari: r.state.lamaKeluhanHari,
      jawabanGejala: r.state.jawabanGejala,
      redFlagYa: r.state.redFlagYa,
      result: r.result,
      peringatan: r.peringatan,
      kb: r.kb,
      docId: r.docId,
    });
  }, [
    r.kb,
    r.result,
    r.waktu,
    r.state.umur,
    r.state.jenisKelamin,
    r.state.lamaKeluhanHari,
    r.state.jawabanGejala,
    r.state.redFlagYa,
    r.peringatan,
    r.docId,
  ]);

  function onKonsultasiUlang() {
    reset();
    router.push('/konsultasi/data-diri');
  }

  function onUnduhPdf() {
    if (!model) return;
    downloadReport(model);
  }

  if (r.phase === 'hydrating' || r.phase === 'loadingKb' || r.phase === 'computing') {
    return (
      <section className="flex flex-col gap-4">
        <p className="text-base text-text-muted">Menghitung tingkat keyakinan sistem…</p>
      </section>
    );
  }

  if (r.phase === 'kbMissing') {
    return (
      <section className="flex flex-col gap-6">
        <Card padding="lg">
          <h1 className="text-subtitle text-primary-900">Basis pengetahuan belum tersedia</h1>
          <p className="mt-2 text-base text-text-muted">
            Admin belum mempublikasikan daftar penyakit dan gejala, sehingga hasil belum dapat
            dihitung. Silakan hubungi pengelola sistem atau coba beberapa saat lagi.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex h-12 items-center justify-center rounded-control px-4 text-base font-semibold text-primary-700 hover:bg-primary-50"
            >
              Kembali ke beranda
            </Link>
          </div>
        </Card>
      </section>
    );
  }

  if (r.phase === 'kbError') {
    return (
      <section className="flex flex-col gap-6">
        <Card padding="lg">
          <h1 className="text-subtitle text-primary-900">Gagal memuat basis pengetahuan</h1>
          <p className="mt-2 text-base text-text-muted">
            {r.error ?? 'Terjadi kesalahan saat memuat basis pengetahuan.'}
          </p>
        </Card>
      </section>
    );
  }

  if (!model) return null;

  return (
    <section className="flex flex-col gap-5">
      {r.phase === 'saving' ? (
        <p className="rounded-control bg-primary-50 px-3 py-2 text-caption text-primary-700">
          Menyimpan jawaban anonim…
        </p>
      ) : null}
      {r.phase === 'saveError' ? (
        <p
          role="alert"
          className="rounded-control border border-warning/40 bg-warning-bg/60 px-3 py-2 text-caption-strong text-warning"
        >
          Gagal menyimpan jawaban: {r.error}. Anda tetap dapat mengunduh PDF.
        </p>
      ) : null}
      <ResultView
        model={model}
        gejalaTotal={r.kb?.gejala.length ?? 0}
        onKonsultasiUlang={onKonsultasiUlang}
        onUnduhPdf={onUnduhPdf}
      />
    </section>
  );
}
