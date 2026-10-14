import { cn } from '@/lib/cn';

export interface LogoProps {
  readonly withLabel?: boolean;
  readonly size?: 'sm' | 'md' | 'lg';
  readonly tone?: 'light' | 'dark';
  readonly className?: string;
}

const sizes = {
  sm: { box: 'h-7 w-7 text-sm', label: 'text-base' },
  md: { box: 'h-9 w-9 text-base', label: 'text-body-strong' },
  lg: { box: 'h-11 w-11 text-lg', label: 'text-subtitle' },
} as const;

export function Logo({
  withLabel = true,
  size = 'md',
  tone = 'light',
  className,
}: LogoProps) {
  const s = sizes[size];
  const labelColor = tone === 'dark' ? 'text-white' : 'text-primary-900';
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span
        aria-hidden="true"
        className={cn(
          'inline-flex items-center justify-center rounded-control bg-primary-700 font-semibold text-white',
          s.box,
        )}
      >
        G
      </span>
      {withLabel ? (
        <span className={cn('font-semibold', s.label, labelColor)}>Gut Analysis Lab</span>
      ) : null}
    </span>
  );
}
