'use client';

import Image from 'next/image';
import { Stethoscope } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useKnowledgeBase } from '@/features/konsultasi/hooks/useKnowledgeBase';
import { getPenyakitIllustrasi } from '@/features/penyakit/illustrasi';

interface KartuPenyakit {
  readonly id: string;
  readonly nama: string;
  readonly deskripsi: string;
}

const FALLBACK: readonly KartuPenyakit[] = [
  {
    id: 'p-diare-akut',
    nama: 'Diare akut',
    deskripsi: 'Buang air besar cair lebih sering dari biasanya dengan onset baru.',
  },
  {
    id: 'p-maag',
    nama: 'Maag',
    deskripsi: 'Nyeri atau tidak nyaman di perut bagian atas (dispepsia).',
  },
  {
    id: 'p-gastritis',
    nama: 'Gastritis',
    deskripsi: 'Peradangan lapisan lambung; dipastikan lewat pemeriksaan.',
  },
  {
    id: 'p-gerd',
    nama: 'GERD',
    deskripsi: 'Asam lambung naik ke kerongkongan, kadang disertai rasa panas di dada.',
  },
  {
    id: 'p-tifoid',
    nama: 'Demam tifoid',
    deskripsi: 'Infeksi bakteri dengan demam yang naik bertahap.',
  },
  {
    id: 'p-hemoroid',
    nama: 'Hemoroid',
    deskripsi: 'Pembengkakan pembuluh darah di sekitar atau dalam anus.',
  },
];

export function KenaliPenyakitSection() {
  const { status, kb } = useKnowledgeBase();

  const kartu: readonly KartuPenyakit[] =
    status === 'ready' && kb && kb.penyakit.length > 0
      ? [...kb.penyakit]
          .sort((a, b) => a.urutan - b.urutan)
          .map((p) => ({ id: p.id, nama: p.nama, deskripsi: p.deskripsi }))
      : FALLBACK;

  return (
    <section id="penyakit" className="bg-surface py-14 sm:py-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6">
        <div className="flex flex-col gap-2 animate-fade-up">
          <h2 className="text-subtitle text-primary-900 sm:text-[24px]">
            Kenali Penyakit Pencernaan
          </h2>
          <p className="text-base text-text-muted">
            Daftar penyakit yang dapat dikenali sistem.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {kartu.map((p, i) => {
            const ilustrasi = getPenyakitIllustrasi(p.id, p.nama);
            return (
              <Card
                key={p.id}
                padding="md"
                className="group flex flex-col animate-fade-up transition-all hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(19,78,74,0.12)]"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="mb-3 flex h-28 items-center justify-center overflow-hidden rounded-control bg-primary-50">
                  {ilustrasi ? (
                    <Image
                      src={ilustrasi}
                      alt=""
                      aria-hidden="true"
                      width={112}
                      height={112}
                      className="h-24 w-24 object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <Stethoscope
                      className="h-10 w-10 text-primary-700 transition-transform duration-300 group-hover:scale-110"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <h3 className="text-body-strong text-primary-900">{p.nama}</h3>
                {p.deskripsi ? (
                  <p className="mt-1 line-clamp-3 text-caption text-text-muted">{p.deskripsi}</p>
                ) : null}
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
