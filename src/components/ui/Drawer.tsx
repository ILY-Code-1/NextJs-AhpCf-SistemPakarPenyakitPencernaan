'use client';

import { X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface DrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly title: string;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
  readonly widthClassName?: string;
}

export function Drawer({ open, onClose, title, children, footer, widthClassName }: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <button
        type="button"
        aria-label="Tutup"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-primary-900/40"
      />
      <aside
        className={cn(
          'absolute right-0 top-0 flex h-full w-full flex-col bg-surface shadow-[0_4px_16px_rgba(19,78,74,0.18)]',
          widthClassName ?? 'max-w-md',
        )}
      >
        <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <h2 id="drawer-title" className="text-subtitle text-primary-900">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Tutup drawer"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-control text-text-muted hover:bg-surface-alt"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer ? (
          <footer className="border-t border-border bg-surface px-5 py-4">{footer}</footer>
        ) : null}
      </aside>
    </div>
  );
}
