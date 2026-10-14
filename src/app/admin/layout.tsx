import type { ReactNode } from 'react';
import { AdminAuthProvider } from '@/features/admin/auth/AdminAuthProvider';

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return <AdminAuthProvider>{children}</AdminAuthProvider>;
}
