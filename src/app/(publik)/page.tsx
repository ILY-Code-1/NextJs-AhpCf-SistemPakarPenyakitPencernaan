import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Clock3, FileText, ShieldCheck } from 'lucide-react';
import { Banner } from '@/components/ui/Banner';
import { Card } from '@/components/ui/Card';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { KenaliPenyakitSection } from '@/features/landing/KenaliPenyakitSection';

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
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-primary-300/30 blur-3xl animate-blob"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-16 bottom-0 h-64 w-64 rounded-full bg-primary-700/15 blur-3xl animate-blob"
            style={{ animationDelay: '2s' }}
          />
          <div className="relative mx-auto grid max-w-6xl gap-10 px-6 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-20">
            <div className="order-1 flex flex-col gap-5">
              <span
                className="inline-flex w-fit items-center gap-2 rounded-full bg-primary-50 px-3 py-1 text-caption-strong text-primary-700 animate-fade-up"
                style={{ animationDelay: '0ms' }}
              >
                <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
                Skrining awal · Tanpa akun
              </span>
              <h1
                className="text-title text-primary-900 animate-fade-up sm:text-[32px] sm:leading-10 lg:text-[40px] lg:leading-[48px]"
                style={{ animationDelay: '80ms' }}
              >
                Kenali keluhan pencernaan Anda lebih awal
              </h1>
              <p
                className="max-w-lg text-base text-text-muted animate-fade-up"
                style={{ animationDelay: '160ms' }}
              >
                Jawab pertanyaan singkat tentang gejala yang Anda rasakan, lalu dapatkan dugaan awal
                beserta saran penanganan dalam sekitar 5 menit.
              </p>
              <div
                className="flex flex-wrap items-center gap-3 animate-fade-up"
                style={{ animationDelay: '240ms' }}
              >
                <Link
                  href="/konsultasi/data-diri"
                  className="group inline-flex h-14 items-center justify-center gap-2 rounded-control bg-primary-700 px-6 text-base font-semibold text-white shadow-[0_8px_24px_rgba(15,118,110,0.25)] transition-all hover:-translate-y-0.5 hover:bg-primary-900 hover:shadow-[0_12px_28px_rgba(15,118,110,0.35)]"
                >
                  Mulai Konsultasi
                  <ArrowRight
                    className="h-5 w-5 transition-transform group-hover:translate-x-1"
                    strokeWidth={1.75}
                  />
                </Link>
                <p className="text-caption text-text-muted">
                  Hasil berupa dugaan awal, bukan diagnosis dokter.
                </p>
              </div>
            </div>
            <div className="order-2 mx-auto w-full max-w-md animate-fade-in-right lg:ml-auto lg:mr-0">
              <div className="animate-float">
                <Image
                  src="/hero.png"
                  alt="Ilustrasi skrining pencernaan"
                  width={1161}
                  height={1161}
                  priority
                  className="h-auto w-full"
                />
              </div>
            </div>
          </div>
        </section>

        <KenaliPenyakitSection />

        <section id="cara-menggunakan" className="py-14 sm:py-16">
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6">
            <div
              className="flex flex-col gap-2 animate-fade-up"
              style={{ animationDelay: '0ms' }}
            >
              <h2 className="text-subtitle text-primary-900 sm:text-[24px]">Cara Menggunakan</h2>
              <p className="text-base text-text-muted">Tiga langkah ringkas, kurang dari lima menit.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {STEPS.map((step, i) => (
                <Card
                  key={step.title}
                  padding="md"
                  className="group animate-fade-up transition-all hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(19,78,74,0.12)]"
                  style={{ animationDelay: `${i * 90}ms` }}
                >
                  <span className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary-700 text-caption-strong text-white transition-transform group-hover:scale-110">
                    {i + 1}
                  </span>
                  <h3 className="text-body-strong text-primary-900">{step.title}</h3>
                  <p className="mt-1 text-caption text-text-muted">{step.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="pb-14 sm:pb-16">
          <div className="mx-auto max-w-6xl px-6">
            <div className="animate-fade-up">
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
          </div>
        </section>
      </main>
      <PublicFooter />
    </>
  );
}
