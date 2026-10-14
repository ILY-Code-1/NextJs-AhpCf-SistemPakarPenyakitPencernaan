'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { Info } from 'lucide-react';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { RadioGroup } from '@/components/ui/RadioGroup';
import { useKonsultasi } from '@/features/konsultasi/state/KonsultasiProvider';
import { useKnowledgeBase } from '@/features/konsultasi/hooks/useKnowledgeBase';
import { WizardFooter } from '@/features/konsultasi/components/WizardFooter';
import type { JenisKelamin } from '@/schemas/shared';
import { DEFAULT_BATAS_UMUR, DEFAULT_UMUR_MAKS } from '@/core/constants';

const JK_OPTIONS: ReadonlyArray<{ value: JenisKelamin; label: string }> = [
  { value: 'L', label: 'Laki-laki' },
  { value: 'P', label: 'Perempuan' },
  { value: 'T', label: 'Tidak ingin menyebutkan' },
];

export default function DataDiriPage() {
  const router = useRouter();
  const { state, setUmur, setJenisKelamin } = useKonsultasi();
  const kb = useKnowledgeBase();
  const batasUmur = kb.kb?.config.batasUmur ?? DEFAULT_BATAS_UMUR;

  const [umurInput, setUmurInput] = useState<string>(state.umur !== null ? String(state.umur) : '');
  const [errors, setErrors] = useState<{ umur?: string; jenisKelamin?: string }>({});

  const parsedUmur = Number.parseInt(umurInput, 10);
  const umurAngka = Number.isFinite(parsedUmur) ? parsedUmur : null;
  const belowBatas = umurAngka !== null && umurAngka > 0 && umurAngka < batasUmur;

  function validate(): boolean {
    const next: typeof errors = {};
    if (umurInput.trim() === '') {
      next.umur = 'Umur wajib diisi.';
    } else if (!Number.isFinite(parsedUmur) || parsedUmur <= 0) {
      next.umur = 'Umur harus berupa angka.';
    } else if (parsedUmur > DEFAULT_UMUR_MAKS) {
      next.umur = `Umur maksimal ${DEFAULT_UMUR_MAKS} tahun.`;
    }
    if (!state.jenisKelamin) {
      next.jenisKelamin = 'Pilih salah satu jenis kelamin.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function onNext() {
    if (!validate()) return;
    setUmur(umurAngka);
    router.push('/konsultasi/tanda-bahaya');
  }

  if (belowBatas) {
    return (
      <section aria-live="polite" className="flex flex-col gap-6">
        <Card padding="lg" className="flex flex-col gap-4">
          <Info className="h-6 w-6 text-primary-700" aria-hidden="true" />
          <h1 className="text-subtitle text-primary-900">
            Sistem ini hanya untuk pengguna dewasa, silakan konsultasi ke dokter/puskesmas
          </h1>
          <p className="text-base text-text-muted">
            Anda memasukkan umur {umurAngka} tahun. Gut Analysis Lab dirancang untuk pengguna
            berusia {batasUmur} tahun ke atas, karena gejala pada anak dan remaja perlu dinilai
            langsung oleh tenaga kesehatan.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outlined"
              onClick={() => {
                setUmurInput('');
                setUmur(null);
                setErrors({});
              }}
            >
              Ubah umur
            </Button>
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

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-title text-primary-900">Data diri</h1>
        <p className="text-base text-text-muted">
          Dua pertanyaan singkat untuk menyesuaikan hasil skrining.
        </p>
      </header>
      <Card padding="lg" className="flex flex-col gap-5">
        <Banner tone="info" title="Tidak perlu nama, data tidak dapat diidentifikasi." />
        <Input
          label="Umur"
          inputMode="numeric"
          placeholder="Contoh: 34"
          suffix="tahun"
          value={umurInput}
          onChange={(e) => setUmurInput(e.currentTarget.value)}
          helper={`Untuk pengguna berusia ${batasUmur} tahun ke atas.`}
          error={errors.umur}
          name="umur"
        />
        <RadioGroup<JenisKelamin>
          name="jenisKelamin"
          label="Jenis kelamin"
          value={state.jenisKelamin}
          onChange={setJenisKelamin}
          options={JK_OPTIONS}
          error={errors.jenisKelamin}
          columns={3}
        />
      </Card>
      <WizardFooter showBack={false} onNext={onNext} />
    </section>
  );
}
