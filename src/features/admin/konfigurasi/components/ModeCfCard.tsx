'use client';

import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';
import type { CfMode } from '@/schemas/shared';

const MODES: ReadonlyArray<{ value: CfMode; title: string; description: string }> = [
  {
    value: 'A',
    title: 'Mode A — Bobot AHP langsung',
    description: 'Nilai bobot AHP dipakai apa adanya sebagai cfPakar. Persentase maksimum biasanya di bawah 100%.',
  },
  {
    value: 'B',
    title: 'Mode B — Dinormalisasi',
    description: 'cfPakar = bobotAhp dibagi bobot tertinggi pada penyakit itu. Persentase bisa mencapai 100%.',
  },
];

export interface ModeCfCardProps {
  readonly value: CfMode;
  readonly onChange: (next: CfMode) => void;
}

export function ModeCfCard({ value, onChange }: ModeCfCardProps) {
  return (
    <Card
      padding="lg"
      title="Mode Certainty Factor"
      subtitle="Menentukan cara cfPakar diturunkan dari bobot AHP."
    >
      <div
        role="radiogroup"
        aria-label="Mode Certainty Factor"
        className="grid gap-3 sm:grid-cols-2"
      >
        {MODES.map((mode) => {
          const selected = mode.value === value;
          return (
            <button
              key={mode.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(mode.value)}
              className={cn(
                'flex items-start gap-3 rounded-card border p-4 text-left transition-colors',
                selected
                  ? 'border-primary-700 bg-primary-50'
                  : 'border-border bg-surface hover:bg-surface-alt',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 h-5 w-5 shrink-0 rounded-full border-2',
                  selected ? 'border-primary-700 bg-primary-700 ring-4 ring-primary-50' : 'border-border bg-surface',
                )}
              />
              <span className="flex flex-col gap-1">
                <span className="text-body-strong text-primary-900">{mode.title}</span>
                <span className="text-caption text-text-muted">{mode.description}</span>
              </span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
