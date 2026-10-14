'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User } from 'firebase/auth';
import { onAuthChange, signIn as fbSignIn, signOutUser } from '@/lib/firebase/auth';
import { getDb } from '@/lib/firebase/client';
import { getAdmin } from '@/repositories/admin.repo';
import type { Admin } from '@/schemas/admin';

export type AdminAuthStatus = 'loading' | 'signedOut' | 'notAdmin' | 'inactive' | 'ready';

export interface AdminAuthContextValue {
  readonly status: AdminAuthStatus;
  readonly user: User | null;
  readonly admin: Admin | null;
  readonly error: string | null;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
}

const Context = createContext<AdminAuthContextValue | null>(null);

function mapFirebaseAuthError(code: string): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/invalid-email':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Email atau kata sandi salah. Periksa kembali isian Anda, lalu coba lagi.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan. Coba lagi beberapa menit.';
    case 'auth/network-request-failed':
      return 'Gagal menghubungi server. Cek koneksi internet Anda.';
    default:
      return 'Gagal masuk. Hubungi pengelola sistem jika masalah berlanjut.';
  }
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AdminAuthStatus>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthChange(async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setAdmin(null);
        setStatus('signedOut');
        return;
      }
      try {
        const doc = await getAdmin(getDb(), nextUser.uid);
        if (!doc) {
          setAdmin(null);
          setStatus('notAdmin');
          return;
        }
        setAdmin(doc);
        setStatus(doc.aktif ? 'ready' : 'inactive');
      } catch (err) {
        console.error('[admin-auth] gagal membaca admins/{uid}', err);
        setAdmin(null);
        setStatus('notAdmin');
      }
    });
    return () => unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setError(null);
    try {
      await fbSignIn(email, password);
    } catch (err) {
      const code = err instanceof Error && 'code' in err ? String((err as { code: unknown }).code) : '';
      const message = mapFirebaseAuthError(code);
      setError(message);
      throw new Error(message);
    }
  }, []);

  const signOut = useCallback(async () => {
    await signOutUser();
    setError(null);
  }, []);

  const value = useMemo<AdminAuthContextValue>(
    () => ({ status, user, admin, error, signIn, signOut }),
    [status, user, admin, error, signIn, signOut],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(Context);
  if (!ctx) throw new Error('useAdminAuth harus dipakai di dalam AdminAuthProvider');
  return ctx;
}
