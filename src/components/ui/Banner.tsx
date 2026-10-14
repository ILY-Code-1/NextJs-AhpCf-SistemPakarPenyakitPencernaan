import type { HTMLAttributes, ReactNode } from 'react';
import { AlertTriangle, Info, ShieldAlert, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';

export type BannerTone = 'info' | 'warning' | 'danger';

export interface BannerProps extends HTMLAttributes<HTMLDivElement> {
  readonly tone?: BannerTone;
  readonly title?: string;
  readonly icon?: ReactNode;
}

const tones: Record<BannerTone, { container: string; icon: ReactNode }> = {
  info: {
    container: 'border-primary-300 bg-primary-50 text-primary-900',
    icon: <Info className="h-5 w-5 text-primary-700" aria-hidden="true" />,
  },
  warning: {
    container: 'border-warning/40 bg-warning-bg text-warning',
    icon: <TriangleAlert className="h-5 w-5 text-warning" aria-hidden="true" />,
  },
  danger: {
    container: 'border-danger/40 bg-danger-bg text-danger',
    icon: <ShieldAlert className="h-5 w-5 text-danger" aria-hidden="true" />,
  },
};

export function Banner({
  tone = 'info',
  title,
  icon,
  className,
  children,
  role,
  ...rest
}: BannerProps) {
  const t = tones[tone];
  return (
    <div
      role={role ?? (tone === 'danger' ? 'alert' : 'status')}
      className={cn('flex gap-3 rounded-card border p-4', t.container, className)}
      {...rest}
    >
      <span className="shrink-0 pt-0.5">{icon ?? t.icon}</span>
      <div className="flex flex-col gap-1">
        {title ? <strong className="text-body-strong">{title}</strong> : null}
        {children ? <div className="text-base leading-6">{children}</div> : null}
      </div>
    </div>
  );
}

export { AlertTriangle };
