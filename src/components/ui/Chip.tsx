import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type ChipTone = 'primary' | 'danger' | 'neutral';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly selected?: boolean;
  readonly tone?: ChipTone;
}

const selectedByTone: Record<ChipTone, string> = {
  primary: 'bg-primary-700 border-primary-700 text-white',
  danger: 'bg-danger border-danger text-white',
  neutral: 'bg-primary-900 border-primary-900 text-white',
};

export function Chip({
  selected = false,
  tone = 'primary',
  className,
  type,
  children,
  ...rest
}: ChipProps) {
  return (
    <button
      type={type ?? 'button'}
      aria-pressed={selected}
      className={cn(
        'inline-flex min-h-12 items-center justify-center gap-1 rounded-control border px-3 py-2 text-sm font-medium transition-colors',
        selected
          ? selectedByTone[tone]
          : 'border-border bg-surface text-primary-900 hover:bg-surface-alt',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
