import { cn } from '@/lib/cn';

export interface AvatarProps {
  readonly name: string;
  readonly size?: 'sm' | 'md';
  readonly className?: string;
}

function initials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return '?';
  const parts = trimmed.split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? '' : '';
  return (first + last).toUpperCase() || first.toUpperCase() || '?';
}

export function Avatar({ name, size = 'md', className }: AvatarProps) {
  const sizeClass = size === 'sm' ? 'h-8 w-8 text-caption-strong' : 'h-10 w-10 text-body-strong';
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-primary-50 text-primary-900 font-semibold',
        sizeClass,
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
