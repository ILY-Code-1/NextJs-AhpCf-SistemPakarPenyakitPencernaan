'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useKonsultasi } from '@/features/konsultasi/state/KonsultasiProvider';

export default function HasilPlaceholderPage() {
  const router = useRouter();
  const { state, hydrated, reset } = useKonsultasi();

  useEffect(() => {
    if (!hydrated) return;
    if (!state.umur || !state.jenisKelamin) {
      router.replace('/konsultasi/data-diri');
    }
  }, [hydrated, state.umur, state.jenisKelamin, router]);

  if (!hydrated) return null;

  const answered = Object.keys(state.jawabanGejala).length;
  const redFlagCount = state.redFlagYa.length;

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-title text-primary-900">Hasil skrining</h1>
        <p className="text-base text-text-muted">
          Perhitungan tingkat keyakinan sistem akan ditambahkan di langkah berikutnya (Step 6). Saat
          ini halaman ini hanya menampilkan ringkasan input Anda.
        </p>
      </header>
      <Card padding="lg">
        <dl className="grid grid-cols-2 gap-4 text-base text-primary-900">
          <div>
            <dt className="text-caption text-text-muted">Umur</dt>
            <dd className="text-body-strong">{state.umur} tahun</dd>
          </div>
          <div>
            <dt className="text-caption text-text-muted">Jenis kelamin</dt>
            <dd className="text-body-strong">
              {state.jenisKelamin === 'L'
                ? 'Laki-laki'
                : state.jenisKelamin === 'P'
                  ? 'Perempuan'
                  : 'Tidak ingin menyebutkan'}
            </dd>
          </div>
          <div>
            <dt className="text-caption text-text-muted">Tanda bahaya</dt>
            <dd className="text-body-strong">
              {redFlagCount > 0 ? `${redFlagCount} dijawab Ya` : 'Tidak ada'}
            </dd>
          </div>
          <div>
            <dt className="text-caption text-text-muted">Gejala dirasakan</dt>
            <dd className="text-body-strong">{answered} jawaban</dd>
          </div>
        </dl>
      </Card>
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outlined"
          onClick={() => {
            reset();
            router.push('/konsultasi/data-diri');
          }}
        >
          Konsultasi Ulang
        </Button>
        <Link
          href="/"
          className="inline-flex h-12 items-center justify-center rounded-control px-4 text-base font-semibold text-primary-700 hover:bg-primary-50"
        >
          Kembali ke beranda
        </Link>
      </div>
    </section>
  );
}
