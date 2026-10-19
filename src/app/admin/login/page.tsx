'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Logo } from '@/components/layout/Logo';
import { useAdminAuth } from '@/features/admin/auth/AdminAuthProvider';

export default function AdminLoginPage() {
  const router = useRouter();
  const { status, signIn, error, signOut } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [reveal, setReveal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'ready') {
      router.replace('/admin/dashboard');
    }
  }, [status, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setLocalError(null);
    try {
      await signIn(email.trim(), password);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  }

  const bannerMessage =
    status === 'notAdmin'
      ? 'Akun Anda belum terdaftar sebagai admin. Hubungi pengelola sistem.'
      : status === 'inactive'
        ? 'Akun admin Anda sedang dinonaktifkan. Hubungi pengelola sistem.'
        : localError ?? error;

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-primary-50 px-6 py-10">
      <Link
        href="/"
        className="absolute left-6 top-6 inline-flex items-center gap-1.5 rounded-control px-2 py-1 text-caption-strong text-primary-700 transition-colors hover:bg-primary-50 hover:text-primary-900"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        Kembali ke beranda
      </Link>
      <Card padding="lg" className="w-full max-w-sm">
        <div className="flex flex-col gap-5">
          <Logo size="md" />
          <div className="flex flex-col gap-1">
            <h1 className="text-subtitle text-primary-900">Masuk panel admin</h1>
            <p className="text-caption text-text-muted">Khusus dokter dan peneliti yang terdaftar.</p>
          </div>
          {bannerMessage ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-card border border-danger/40 bg-danger-bg/60 p-3 text-danger"
            >
              <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
              <div className="flex flex-col gap-0.5">
                <strong className="text-body-strong">Email atau kata sandi salah</strong>
                <span className="text-caption">{bannerMessage}</span>
              </div>
            </div>
          ) : null}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              name="email"
              type="email"
              label="Email"
              placeholder="nama@domain.id"
              autoComplete="email"
              prefixIcon={<Mail className="h-4 w-4" />}
              value={email}
              onChange={(e) => setEmail(e.currentTarget.value)}
            />
            <Input
              name="password"
              type={reveal ? 'text' : 'password'}
              label="Kata sandi"
              autoComplete="current-password"
              prefixIcon={<Lock className="h-4 w-4" />}
              suffix={
                <button
                  type="button"
                  aria-label={reveal ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  onClick={() => setReveal((v) => !v)}
                  className="text-text-muted hover:text-primary-700"
                >
                  {reveal ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
            />
            <Button type="submit" variant="primary" fullWidth disabled={submitting}>
              {submitting ? 'Memeriksa…' : 'Masuk'}
            </Button>
          </form>
          <p className="text-center text-caption text-text-muted">
            Lupa kata sandi? Hubungi pengelola sistem.
          </p>
          {(status === 'notAdmin' || status === 'inactive') && (
            <Button variant="text" onClick={() => void signOut()}>
              Keluar dari akun ini
            </Button>
          )}
        </div>
      </Card>
    </main>
  );
}
