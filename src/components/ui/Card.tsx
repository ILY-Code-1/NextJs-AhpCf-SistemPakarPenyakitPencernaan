import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  readonly title?: string;
  readonly subtitle?: string;
  readonly actions?: ReactNode;
  readonly padding?: 'sm' | 'md' | 'lg' | 'none';
}

const paddings = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
} as const;

export function Card({
  title,
  subtitle,
  actions,
  padding = 'md',
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <section
      className={cn(
        'rounded-card border border-border bg-surface',
        paddings[padding],
        className,
      )}
      {...rest}
    >
      {title || subtitle || actions ? (
        <header className="mb-4 flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            {title ? <h3 className="text-subtitle text-primary-900">{title}</h3> : null}
            {subtitle ? <p className="text-caption text-text-muted">{subtitle}</p> : null}
          </div>
          {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}
