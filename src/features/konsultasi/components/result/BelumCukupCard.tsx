'use client';

import { Info } from 'lucide-react';
import { Card } from '@/components/ui/Card';

export function BelumCukupCard() {
  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <Info className="h-6 w-6 text-primary-700" aria-hidden="true" />
      <h2 className="text-subtitle text-primary-900">
        Indikasi belum cukup, sebaiknya konsultasi ke dokter
      </h2>
      <p className="text-base text-text-muted">
        Jawaban Anda belum cukup kuat mengarah ke salah satu penyakit di dalam sistem. Ini tidak
        berarti Anda pasti sehat.
      </p>
      <div className="border-t border-border pt-4">
        <h3 className="text-caption-strong text-primary-900">Yang dapat Anda lakukan</h3>
        <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-base text-primary-900">
          <li>Catat gejala yang Anda rasakan, kapan muncul, dan berapa lama.</li>
          <li>Konsultasikan ke dokter atau puskesmas terdekat, terutama bila keluhan menetap.</li>
          <li>Ulangi konsultasi jika muncul gejala baru.</li>
        </ul>
      </div>
    </Card>
  );
}
