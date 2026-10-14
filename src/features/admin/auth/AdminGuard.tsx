'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useAdminAuth } from './AdminAuthProvider';

export function AdminGuard({ children }: { children: ReactNode }) {
  const { status } = useAdminAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === 'signedOut' || status === 'notAdmin' || status === 'inactive') {
      router.replace('/admin/login');
    }
  }, [status, router]);

  if (status === 'ready') return <>{children}</>;
  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-primary-50">
        <p className="text-base text-text-muted">Memeriksa akun admin…</p>
      </div>
    );
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-primary-50">
      <p className="text-base text-text-muted">Mengalihkan ke halaman masuk…</p>
    </div>
  );
}
