'use client';

import { cn } from '@/lib/cn';

const EPS = 1e-9;

const POSITIONS: ReadonlyArray<{ value: number; label: string; side: 'left' | 'center' | 'right' }> = [
  { value: 9, label: '9', side: 'left' },
  { value: 8, label: '8', side: 'left' },
  { value: 7, label: '7', side: 'left' },
  { value: 6, label: '6', side: 'left' },
  { value: 5, label: '5', side: 'left' },
  { value: 4, label: '4', side: 'left' },
  { value: 3, label: '3', side: 'left' },
  { value: 2, label: '2', side: 'left' },
  { value: 1, label: '1', side: 'center' },
  { value: 1 / 2, label: '2', side: 'right' },
  { value: 1 / 3, label: '3', side: 'right' },
  { value: 1 / 4, label: '4', side: 'right' },
  { value: 1 / 5, label: '5', side: 'right' },
  { value: 1 / 6, label: '6', side: 'right' },
  { value: 1 / 7, label: '7', side: 'right' },
  { value: 1 / 8, label: '8', side: 'right' },
  { value: 1 / 9, label: '9', side: 'right' },
];

export interface SaatyScaleRowProps {
  readonly leftLabel: string;
  readonly rightLabel: string;
  readonly value: number;
  readonly highlighted?: boolean;
  readonly onChange: (next: number) => void;
}

export function SaatyScaleRow({ leftLabel, rightLabel, value, highlighted, onChange }: SaatyScaleRowProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-[minmax(0,8rem),1fr,minmax(0,8rem)] items-center gap-3 rounded-control border px-3 py-2',
        highlighted ? 'border-danger bg-danger-bg/40' : 'border-border bg-surface',
      )}
    >
      <div className="truncate text-caption-strong text-primary-900">{leftLabel}</div>
      <div
        role="radiogroup"
        aria-label={`Perbandingan ${leftLabel} dan ${rightLabel}`}
        className="flex items-center justify-center gap-0.5 overflow-x-auto"
      >
        {POSITIONS.map((pos) => {
          const selected = Math.abs(pos.value - value) < EPS;
          return (
            <button
              key={`${pos.side}-${pos.label}`}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={
                pos.side === 'center'
                  ? 'Sama penting'
                  : pos.side === 'left'
                    ? `${leftLabel} ${pos.label} kali lebih penting`
                    : `${rightLabel} ${pos.label} kali lebih penting`
              }
              onClick={() => onChange(pos.value)}
              className={cn(
                'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded border text-caption-strong transition-colors',
                selected
                  ? 'border-primary-700 bg-primary-700 text-white'
                  : 'border-border bg-surface text-primary-900 hover:bg-surface-alt',
                pos.side === 'center' && !selected && 'bg-primary-50',
              )}
            >
              {pos.label}
            </button>
          );
        })}
      </div>
      <div className="truncate text-right text-caption-strong text-primary-900">{rightLabel}</div>
    </div>
  );
}
