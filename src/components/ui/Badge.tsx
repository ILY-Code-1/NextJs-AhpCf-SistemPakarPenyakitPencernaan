import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type BadgeTone = 'success' | 'danger' | 'warning' | 'muted' | 'info';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  readonly tone?: BadgeTone;
  readonly leftIcon?: ReactNode;
}

const tones: Record<BadgeTone, string> = {
  success: 'bg-success-bg text-success',
  danger: 'bg-danger-bg text-danger',
  warning: 'bg-warning-bg text-warning',
  muted: 'bg-surface-alt text-text-muted',
  info: 'bg-primary-50 text-primary-700',
};

export function Badge({ tone = 'muted', leftIcon, className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-control px-2 py-0.5 text-caption-strong',
        tones[tone],
        className,
      )}
      {...rest}
    >
      {leftIcon}
      {children}
    </span>
  );
}
