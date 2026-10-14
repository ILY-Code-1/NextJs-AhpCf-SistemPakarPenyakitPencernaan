'use client';

import { Badge } from '@/components/ui/Badge';
import { Chip } from '@/components/ui/Chip';
import { cn } from '@/lib/cn';
import type { SkalaCfItem } from '@/schemas/shared';

export interface GejalaCardProps {
  readonly order: number;
  readonly gejalaId: string;
  readonly pertanyaanAwam: string;
  readonly skala: readonly SkalaCfItem[];
  readonly value: number;
  readonly onChange: (value: number) => void;
}

function labelFor(skala: readonly SkalaCfItem[], value: number): string | null {
  const found = skala.find((item) => Math.abs(item.nilai - value) < 1e-9);
  return found ? found.label : null;
}

export function GejalaCard({ order, gejalaId, pertanyaanAwam, skala, value, onChange }: GejalaCardProps) {
  const activeLabel = labelFor(skala, value);
  const answered = value > 0;
  return (
    <section
      aria-labelledby={`${gejalaId}-question`}
      className={cn(
        'flex flex-col gap-3 rounded-card border bg-surface p-5 transition-colors',
        answered ? 'border-primary-700' : 'border-border',
      )}
    >
      <header className="flex items-start justify-between gap-3">
        <p className="text-caption text-text-muted">Gejala {order}</p>
        {answered && activeLabel ? <Badge tone="info">{activeLabel}</Badge> : null}
      </header>
      <p id={`${gejalaId}-question`} className="text-body-strong text-primary-900">
        {pertanyaanAwam}
      </p>
      <div role="radiogroup" aria-labelledby={`${gejalaId}-question`} className="flex flex-wrap gap-2">
        {skala.map((item) => (
          <Chip
            key={item.label}
            role="radio"
            aria-checked={Math.abs(item.nilai - value) < 1e-9}
            selected={Math.abs(item.nilai - value) < 1e-9}
            onClick={() => onChange(item.nilai)}
          >
            {item.label}
          </Chip>
        ))}
      </div>
    </section>
  );
}
