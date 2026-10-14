'use client';

import type { ReactNode } from 'react';
import { AdminSidebar } from './AdminSidebar';
import { AdminTopbar } from './AdminTopbar';

export interface AdminShellProps {
  readonly adminNama: string;
  readonly onSignOut: () => void;
  readonly children: ReactNode;
}

export function AdminShell({ adminNama, onSignOut, children }: AdminShellProps) {
  return (
    <div className="flex min-h-screen bg-primary-50 text-primary-900">
      <AdminSidebar onSignOut={onSignOut} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar nama={adminNama} />
        <main className="flex-1 px-6 py-6">{children}</main>
      </div>
    </div>
  );
}
