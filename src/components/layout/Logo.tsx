import Image from 'next/image';
import { cn } from '@/lib/cn';

export interface LogoProps {
  readonly withLabel?: boolean;
  readonly size?: 'sm' | 'md' | 'lg';
  readonly tone?: 'light' | 'dark';
  readonly className?: string;
}

const sizes = {
  sm: { box: 'h-7 w-7', px: 28, label: 'text-base' },
  md: { box: 'h-9 w-9', px: 36, label: 'text-body-strong' },
  lg: { box: 'h-11 w-11', px: 44, label: 'text-subtitle' },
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
      <Image
        src="/logo.png"
        alt=""
        aria-hidden="true"
        width={s.px}
        height={s.px}
        priority
        className={cn('rounded-control', s.box)}
      />
      {withLabel ? (
        <span className={cn('font-semibold', s.label, labelColor)}>Gut Analysis Lab</span>
      ) : null}
    </span>
  );
}
