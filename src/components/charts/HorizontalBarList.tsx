import { cn } from '@/lib/cn';

export interface HorizontalBarItem {
  readonly key: string;
  readonly label: string;
  readonly value: number;
}

export interface HorizontalBarListProps {
  readonly items: readonly HorizontalBarItem[];
  readonly className?: string;
  readonly maxOverride?: number;
}

export function HorizontalBarList({ items, className, maxOverride }: HorizontalBarListProps) {
  const max = Math.max(1, maxOverride ?? items.reduce((m, item) => Math.max(m, item.value), 0));
  return (
    <ul className={cn('flex flex-col gap-3', className)}>
      {items.map((item) => {
        const pct = (item.value / max) * 100;
        const muted = item.key === '__belum_cukup';
        return (
          <li key={item.key} className="grid grid-cols-[minmax(0,8rem),1fr,auto] items-center gap-3">
            <span className={cn('truncate text-caption', muted ? 'text-text-muted' : 'text-primary-900')}>
              {item.label}
            </span>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-alt">
              <div
                className={cn('h-full rounded-full', muted ? 'bg-text-muted' : 'bg-primary-700')}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="min-w-10 text-right text-caption-strong text-primary-900">
              {item.value}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
