'use client';

import { Chip } from '@/components/ui/Chip';

export interface YaTidakRowProps {
  readonly id: string;
  readonly question: string;
  readonly value: 'ya' | 'tidak';
  readonly onChange: (value: 'ya' | 'tidak') => void;
}

export function YaTidakRow({ id, question, value, onChange }: YaTidakRowProps) {
  return (
    <div className="flex flex-col gap-3 border-t border-danger/20 py-4 first:border-t-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
      <p id={`${id}-label`} className="pr-4 text-base text-primary-900">
        {question}
      </p>
      <div
        role="group"
        aria-labelledby={`${id}-label`}
        className="flex gap-2"
      >
        <Chip selected={value === 'tidak'} onClick={() => onChange('tidak')}>
          Tidak
        </Chip>
        <Chip tone="danger" selected={value === 'ya'} onClick={() => onChange('ya')}>
          Ya
        </Chip>
      </div>
    </div>
  );
}
