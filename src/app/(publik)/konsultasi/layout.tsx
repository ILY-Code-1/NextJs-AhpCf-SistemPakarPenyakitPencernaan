'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { Stepper } from '@/components/ui/Stepper';
import { KonsultasiProvider } from '@/features/konsultasi/state/KonsultasiProvider';

const STEPS = [
  { label: 'Data diri', match: '/konsultasi/data-diri' },
  { label: 'Tanda bahaya', match: '/konsultasi/tanda-bahaya' },
  { label: 'Gejala', match: '/konsultasi/gejala' },
  { label: 'Hasil', match: '/konsultasi/hasil' },
] as const;

export default function KonsultasiLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '';
  const activeIndex = Math.max(
    0,
    STEPS.findIndex((s) => pathname.startsWith(s.match)),
  );
  return (
    <KonsultasiProvider>
      <PublicHeader variant="minimal" />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-8">
        <Stepper steps={STEPS.map(({ label }) => ({ label }))} activeIndex={activeIndex} />
        {children}
      </main>
    </KonsultasiProvider>
  );
}
