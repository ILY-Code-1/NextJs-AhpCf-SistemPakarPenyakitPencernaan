'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import { ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { useKonsultasi } from '@/features/konsultasi/state/KonsultasiProvider';
import { useKnowledgeBase } from '@/features/konsultasi/hooks/useKnowledgeBase';
import { WizardFooter } from '@/features/konsultasi/components/WizardFooter';
import { YaTidakRow } from '@/features/konsultasi/components/YaTidakRow';
import type { PublishedRedFlag } from '@/schemas/kb';

const UMUM_LABEL = 'Umum';

interface RedFlagGroup {
  readonly key: string;
  readonly label: string;
  readonly items: readonly PublishedRedFlag[];
}

function groupRedFlags(redFlags: readonly PublishedRedFlag[]): readonly RedFlagGroup[] {
  const sorted = [...redFlags].sort((a, b) => a.urutan - b.urutan);
  const groupsMap = new Map<string, { label: string; items: PublishedRedFlag[] }>();
  for (const rf of sorted) {
    const groupLabel = rf.kelompok?.trim() ? rf.kelompok.trim() : UMUM_LABEL;
    const key = groupLabel.toLowerCase();
    const existing = groupsMap.get(key);
    if (existing) {
      existing.items.push(rf);
    } else {
      groupsMap.set(key, { label: groupLabel, items: [rf] });
    }
  }
  const umumKey = UMUM_LABEL.toLowerCase();
  const umum = groupsMap.get(umumKey);
  const rest = [...groupsMap.entries()]
    .filter(([key]) => key !== umumKey)
    .map(([key, value]) => ({ key, label: value.label, items: value.items }));
  const out: RedFlagGroup[] = [];
  if (umum) out.push({ key: umumKey, label: umum.label, items: umum.items });
  for (const g of rest) out.push(g);
  return out;
}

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

  const redFlags = kb.kb?.redFlag;
  const groups = useMemo(() => groupRedFlags(redFlags ?? []), [redFlags]);
  const yaCount = state.redFlagYa.length;

  if (!hydrated) return null;

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-title text-primary-900">Apakah Anda mengalami hal berikut?</h1>
        <p className="text-base text-text-muted">
          Jawab sesuai kondisi Anda saat ini. Pertanyaan ini terpisah dari form gejala.
        </p>
      </header>

      {kb.status === 'loading' ? (
        <Card padding="lg" className="border-danger/40 bg-danger-bg/40" title="Tanda bahaya">
          <p className="text-base text-text-muted">Memuat daftar tanda bahaya…</p>
        </Card>
      ) : kb.status !== 'ready' || !redFlags || redFlags.length === 0 ? (
        <Card padding="lg" className="border-danger/40 bg-danger-bg/40" title="Tanda bahaya">
          <div className="flex items-start gap-3 rounded-card border border-dashed border-danger/40 bg-surface p-4">
            <ShieldAlert className="h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
            <p className="text-base text-text-muted">
              Daftar tanda bahaya belum dipublikasikan. Anda tetap dapat melanjutkan ke pertanyaan
              gejala. Hubungi admin untuk mempublikasikan basis pengetahuan.
            </p>
          </div>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {groups.map((group) => (
            <Card
              key={group.key}
              padding="lg"
              className="border-danger/40 bg-danger-bg/40"
              title={group.label === UMUM_LABEL ? 'Tanda bahaya' : `Tanda bahaya · ${group.label}`}
            >
              <div className="flex flex-col">
                {group.items.map((rf) => (
                  <YaTidakRow
                    key={rf.id}
                    id={rf.id}
                    question={rf.pertanyaanAwam}
                    value={state.redFlagYa.includes(rf.id) ? 'ya' : 'tidak'}
                    onChange={(v) => toggleRedFlag(rf.id, v === 'ya')}
                  />
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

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
