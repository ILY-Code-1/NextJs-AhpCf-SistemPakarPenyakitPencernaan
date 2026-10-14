'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { DEFAULT_SKALA_CF } from '@/core/constants';
import { useKonsultasi } from '@/features/konsultasi/state/KonsultasiProvider';
import { useKnowledgeBase } from '@/features/konsultasi/hooks/useKnowledgeBase';
import { useGejalaPaging } from '@/features/konsultasi/hooks/useGejalaPaging';
import { GejalaCard } from '@/features/konsultasi/components/GejalaCard';
import { WizardFooter } from '@/features/konsultasi/components/WizardFooter';
import type { SkalaCfItem } from '@/schemas/shared';

const FALLBACK_SKALA: readonly SkalaCfItem[] = DEFAULT_SKALA_CF;

export default function GejalaPage() {
  const router = useRouter();
  const { state, hydrated, setJawaban } = useKonsultasi();
  const kb = useKnowledgeBase();

  useEffect(() => {
    if (!hydrated) return;
    if (!state.umur || !state.jenisKelamin) {
      router.replace('/konsultasi/data-diri');
    }
  }, [hydrated, state.umur, state.jenisKelamin, router]);

  const gejala = kb.kb?.gejala ?? [];
  const skala: readonly SkalaCfItem[] =
    kb.kb?.config.skalaCfUser && kb.kb.config.skalaCfUser.length > 0
      ? kb.kb.config.skalaCfUser
      : FALLBACK_SKALA;
  const paging = useGejalaPaging(gejala);

  if (!hydrated || kb.status === 'loading') {
    return (
      <section className="flex flex-col gap-6">
        <p className="text-base text-text-muted">Memuat daftar gejala…</p>
      </section>
    );
  }

  if (kb.status !== 'ready' || gejala.length === 0) {
    return (
      <section className="flex flex-col gap-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-title text-primary-900">Gejala yang Anda rasakan</h1>
        </header>
        <Card padding="lg">
          <p className="text-base text-text-muted">
            Basis pengetahuan belum dipublikasikan. Hubungi admin untuk mempublikasikan daftar
            gejala sebelum melanjutkan.
          </p>
        </Card>
        <WizardFooter
          onBack={() => router.push('/konsultasi/tanda-bahaya')}
          showBack
          nextDisabled
        />
      </section>
    );
  }

  function onBack() {
    if (paging.isFirst) {
      router.push('/konsultasi/tanda-bahaya');
      return;
    }
    paging.prev();
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function onNext() {
    if (paging.isLast) {
      router.push('/konsultasi/hasil');
      return;
    }
    paging.next();
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <section className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="text-title text-primary-900">Gejala yang Anda rasakan</h1>
        <p className="text-base text-text-muted">
          Pilih seberapa yakin Anda merasakan setiap gejala. Biarkan Tidak bila tidak merasakannya.
        </p>
      </header>
      <ProgressBar
        value={paging.progress}
        label={`Pertanyaan ${paging.firstIndex + 1}–${paging.lastIndex} dari ${paging.totalCount}`}
        caption={`${Math.round(paging.progress)}%`}
      />
      <div className="flex flex-col gap-4">
        {paging.pageItems.map((item, i) => (
          <GejalaCard
            key={item.id}
            order={paging.firstIndex + i + 1}
            gejalaId={item.id}
            pertanyaanAwam={item.pertanyaanAwam}
            skala={skala}
            value={state.jawabanGejala[item.id] ?? 0}
            onChange={(v) => setJawaban(item.id, v)}
          />
        ))}
      </div>
      <WizardFooter
        onBack={onBack}
        onNext={onNext}
        nextLabel={paging.isLast ? 'Lihat Hasil' : 'Lanjut'}
      />
    </section>
  );
}
