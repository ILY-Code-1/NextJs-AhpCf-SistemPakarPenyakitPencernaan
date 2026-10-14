import { Avatar } from '@/components/ui/Avatar';

export interface AdminTopbarProps {
  readonly nama: string;
  readonly peran?: string;
}

export function AdminTopbar({ nama, peran = 'Pakar' }: AdminTopbarProps) {
  return (
    <header className="flex items-center justify-between border-b border-border bg-surface px-6 py-3">
      <span className="text-caption text-text-muted">Panel admin</span>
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
