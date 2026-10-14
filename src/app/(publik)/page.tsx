import Link from 'next/link';
import { ArrowRight, Clock3, FileText, HeartPulse, ShieldCheck, Stethoscope } from 'lucide-react';
import { Banner } from '@/components/ui/Banner';
import { Card } from '@/components/ui/Card';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { PublicHeader } from '@/components/layout/PublicHeader';

const SAMPLE_PENYAKIT = [
  {
    nama: 'Penyakit A',
    deskripsi:
      'Gangguan pada lambung yang umumnya ditandai rasa perih di ulu hati, mual, dan perut terasa penuh.',
  },
  {
    nama: 'Penyakit B',
    deskripsi:
      'Peradangan saluran cerna yang sering muncul bersama diare, kram perut, dan badan terasa lemas.',
  },
  {
    nama: 'Penyakit C',
    deskripsi:
      'Naiknya asam lambung ke kerongkongan yang menimbulkan rasa panas di dada dan mulut terasa asam.',
  },
  {
    nama: 'Penyakit D',
    deskripsi:
      'Gangguan gerak usus yang membuat buang air besar menjadi sulit, jarang, atau tidak teratur.',
  },
] as const;

const STEPS = [
  { title: 'Isi data diri', description: 'Masukkan umur dan jenis kelamin. Tidak perlu nama atau akun.' },
  { title: 'Jawab gejala', description: 'Pilih seberapa yakin Anda merasakan setiap gejala yang ditanyakan.' },
  { title: 'Lihat hasil', description: 'Dapatkan dugaan awal, tingkat keyakinan sistem, dan saran penanganan.' },
] as const;

export default function LandingPage() {
  return (
    <>
      <PublicHeader variant="full" />
      <main className="flex-1">
        <section className="mx-auto grid max-w-6xl gap-10 px-6 py-14 lg:grid-cols-[1.1fr,0.9fr] lg:items-center">
          <div className="flex flex-col gap-5">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-primary-50 px-3 py-1 text-caption-strong text-primary-700">
              <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
              Skrining awal · Tanpa akun
            </span>
            <h1 className="text-title text-primary-900 sm:text-[32px] sm:leading-10">
              Kenali keluhan pencernaan Anda lebih awal
            </h1>
            <p className="max-w-lg text-base text-text-muted">
              Jawab pertanyaan singkat tentang gejala yang Anda rasakan, lalu dapatkan dugaan awal
              beserta saran penanganan dalam sekitar 5 menit.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/konsultasi/data-diri"
                className="inline-flex h-14 items-center justify-center gap-2 rounded-control bg-primary-700 px-6 text-base font-semibold text-white transition-colors hover:bg-primary-900"
              >
                Mulai Konsultasi
                <ArrowRight className="h-5 w-5" strokeWidth={1.75} />
              </Link>
              <p className="text-caption text-text-muted">
                Hasil berupa dugaan awal, bukan diagnosis dokter.
              </p>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="relative mx-auto flex aspect-square w-full max-w-md items-center justify-center rounded-card border border-border bg-surface shadow-[0_4px_16px_rgba(19,78,74,0.08)]"
          >
            <div className="flex h-40 w-40 items-center justify-center rounded-full bg-primary-50 text-primary-700">
              <Stethoscope className="h-20 w-20" strokeWidth={1.5} />
            </div>
            <span className="absolute bottom-6 right-6 inline-flex items-center gap-2 rounded-control bg-primary-900 px-3 py-1.5 text-caption-strong text-white">
              <HeartPulse className="h-4 w-4" strokeWidth={1.75} />
              AHP + Certainty Factor
            </span>
          </div>
        </section>

        <section id="penyakit" className="bg-surface py-14">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6">
            <div className="flex flex-col gap-2">
              <h2 className="text-subtitle text-primary-900">Kenali Penyakit Pencernaan</h2>
              <p className="text-base text-text-muted">
                Contoh penyakit yang dapat dikenali sistem.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SAMPLE_PENYAKIT.map((item) => (
                <Card key={item.nama} padding="md">
                  <div
                    aria-hidden="true"
                    className="mb-3 flex h-24 items-center justify-center rounded-control bg-primary-50 text-primary-700"
                  >
                    <Stethoscope className="h-8 w-8" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-body-strong text-primary-900">{item.nama}</h3>
                  <p className="mt-1 text-caption text-text-muted">{item.deskripsi}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="cara-menggunakan" className="py-14">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6">
            <h2 className="text-subtitle text-primary-900">Cara Menggunakan</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {STEPS.map((step, i) => (
                <Card key={step.title} padding="md">
                  <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary-700 text-caption-strong text-white">
                    {i + 1}
                  </span>
                  <h3 className="text-body-strong text-primary-900">{step.title}</h3>
                  <p className="mt-1 text-caption text-text-muted">{step.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="pb-14">
          <div className="mx-auto max-w-6xl px-6">
            <Banner
              tone="info"
              title="Bukan diagnosis medis"
              icon={<FileText className="h-5 w-5 text-primary-700" aria-hidden="true" />}
            >
              Gut Analysis Lab memberikan dugaan awal berdasarkan jawaban Anda dan tidak menggantikan
              pemeriksaan oleh dokter. Jika keluhan berat, menetap, atau memburuk, segera hubungi
              tenaga kesehatan.
              <span className="mt-3 inline-flex items-center gap-1 text-caption text-primary-700">
                <Clock3 className="h-4 w-4" strokeWidth={1.75} /> Konsultasi sekitar 5 menit
              </span>
            </Banner>
          </div>
        </section>
      </main>
      <PublicFooter />
    </>
  );
}
