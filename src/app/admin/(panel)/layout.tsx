'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { AdminShell } from '@/components/layout/AdminShell';
import { AdminGuard } from '@/features/admin/auth/AdminGuard';
import { useAdminAuth } from '@/features/admin/auth/AdminAuthProvider';

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <AdminGuard>
      <PanelInner>{children}</PanelInner>
    </AdminGuard>
  );
}

function PanelInner({ children }: { children: ReactNode }) {
  const { admin, signOut } = useAdminAuth();
  const router = useRouter();
  async function handleSignOut() {
    await signOut();
    router.replace('/admin/login');
  }
  return (
    <AdminShell adminNama={admin?.nama ?? 'Admin'} onSignOut={() => void handleSignOut()}>
      {children}
    </AdminShell>
  );
}
