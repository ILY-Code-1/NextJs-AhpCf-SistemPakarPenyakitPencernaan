import { Menu } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';

export interface AdminTopbarProps {
  readonly nama: string;
  readonly peran?: string;
  readonly onMenuClick?: () => void;
}

export function AdminTopbar({ nama, peran = 'Pakar', onMenuClick }: AdminTopbarProps) {
  return (
    <header className="flex items-center justify-between border-b border-border bg-surface px-4 py-3 lg:px-6">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Buka menu"
          className="rounded-control p-2 text-primary-900 transition-colors hover:bg-primary-50 lg:hidden"
        >
          <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </button>
        <span className="text-caption text-text-muted">Panel admin</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex flex-col items-end leading-tight">
          <span className="text-caption-strong text-primary-900">{nama}</span>
          <span className="text-caption text-text-muted">{peran}</span>
        </div>
        <Avatar name={nama} size="md" />
      </div>
    </header>
  );
}
