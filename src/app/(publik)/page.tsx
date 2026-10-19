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
        <section className="mx-auto grid max-w-6xl gap-10 px-6 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="order-1 flex flex-col gap-5">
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
          <div className="order-2 mx-auto w-full max-w-md lg:ml-auto lg:mr-0">
            <Image
              src="/hero.png"
              alt="Ilustrasi skrining pencernaan"
              width={1161}
              height={1161}
              priority
              className="h-auto w-full"
            />
          </div>
        </section>

        <KenaliPenyakitSection />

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
