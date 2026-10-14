'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { useKonsultasi } from '@/features/konsultasi/state/KonsultasiProvider';
import { useKnowledgeBase } from '@/features/konsultasi/hooks/useKnowledgeBase';
import { WizardFooter } from '@/features/konsultasi/components/WizardFooter';
import { YaTidakRow } from '@/features/konsultasi/components/YaTidakRow';

export default function TandaBahayaPage() {
  const router = useRouter();
  const { state, hydrated, toggleRedFlag } = useKonsultasi();
  const kb = useKnowledgeBase();

  useEffect(() => {
    if (!hydrated) return;
    if (!state.umur || !state.jenisKelamin) {
      router.replace('/konsultasi/data-diri');
    }
  }, [hydrated, state.umur, state.jenisKelamin, router]);

  if (!hydrated) return null;

  const redFlags = kb.kb?.redFlag ?? [];
  const yaCount = state.redFlagYa.length;

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-title text-primary-900">Apakah Anda mengalami hal berikut?</h1>
        <p className="text-base text-text-muted">
          Jawab sesuai kondisi Anda saat ini. Pertanyaan ini terpisah dari form gejala.
        </p>
      </header>
      <Card
        padding="lg"
        className="border-danger/40 bg-danger-bg/40"
        title="Tanda bahaya"
      >
        {kb.status === 'loading' ? (
          <p className="text-base text-text-muted">Memuat daftar tanda bahaya…</p>
        ) : kb.status !== 'ready' || redFlags.length === 0 ? (
          <div className="flex items-start gap-3 rounded-card border border-dashed border-danger/40 bg-surface p-4">
            <ShieldAlert className="h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
            <p className="text-base text-text-muted">
              Daftar tanda bahaya belum dipublikasikan. Anda tetap dapat melanjutkan ke pertanyaan
              gejala. Hubungi admin untuk mempublikasikan basis pengetahuan.
            </p>
          </div>
        ) : (
          <div className="flex flex-col">
            {redFlags.map((rf) => (
              <YaTidakRow
                key={rf.id}
                id={rf.id}
                question={rf.pertanyaanAwam}
                value={state.redFlagYa.includes(rf.id) ? 'ya' : 'tidak'}
                onChange={(v) => toggleRedFlag(rf.id, v === 'ya')}
              />
            ))}
          </div>
        )}
      </Card>
      {yaCount > 0 ? (
        <p className="flex items-center gap-2 text-base text-danger">
          <Badge tone="danger">{yaCount}</Badge>
          Anda menjawab Ya pada {yaCount} tanda bahaya. Anda tetap dapat melanjutkan, dan halaman
          hasil akan menampilkan peringatan.
        </p>
      ) : null}
      <WizardFooter
        onBack={() => router.push('/konsultasi/data-diri')}
        onNext={() => router.push('/konsultasi/gejala')}
      />
    </section>
  );
}
