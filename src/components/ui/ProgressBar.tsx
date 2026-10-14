import { cn } from '@/lib/cn';

export interface ProgressBarProps {
  readonly value: number;
  readonly max?: number;
  readonly label?: string;
  readonly caption?: string;
  readonly tone?: 'primary' | 'muted';
  readonly size?: 'sm' | 'md';
  readonly className?: string;
  readonly ariaLabel?: string;
}

export function ProgressBar({
  value,
  max = 100,
  label,
  caption,
  tone = 'primary',
  size = 'md',
  className,
  ariaLabel,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(max, value));
  const percent = max === 0 ? 0 : (clamped / max) * 100;
  const hasLabel = label !== undefined || caption !== undefined;
  const trackHeight = size === 'sm' ? 'h-1.5' : 'h-2';
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {hasLabel ? (
        <div className="flex items-center justify-between gap-3">
          {label ? <span className="text-caption text-text-muted">{label}</span> : <span />}
          {caption ? <span className="text-caption-strong text-primary-900">{caption}</span> : null}
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={ariaLabel ?? label ?? 'Progres'}
        className={cn('w-full overflow-hidden rounded-full bg-surface-alt', trackHeight)}
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width]',
            tone === 'primary' ? 'bg-primary-700' : 'bg-text-muted',
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
