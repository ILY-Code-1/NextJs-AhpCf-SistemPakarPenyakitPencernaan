import Link from 'next/link';
import { Logo } from './Logo';

export type PublicHeaderVariant = 'full' | 'minimal';

export interface PublicHeaderProps {
  readonly variant?: PublicHeaderVariant;
}

export function PublicHeader({ variant = 'full' }: PublicHeaderProps) {
  if (variant === 'minimal') {
    return (
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl items-center px-6 py-4">
          <Link href="/" aria-label="Beranda Gut Analysis Lab">
            <Logo size="md" />
          </Link>
        </div>
      </header>
    );
  }
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" aria-label="Beranda Gut Analysis Lab">
          <Logo size="md" />
        </Link>
        <nav aria-label="Navigasi utama" className="hidden items-center gap-6 md:flex">
          <Link href="/#penyakit" className="text-base text-primary-900 hover:text-primary-700">
            Penyakit
          </Link>
          <Link
            href="/#cara-menggunakan"
            className="text-base text-primary-900 hover:text-primary-700"
          >
            Cara menggunakan
          </Link>
          <Link
            href="/konsultasi/data-diri"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-control bg-primary-700 px-4 text-base font-semibold text-white transition-colors hover:bg-primary-900"
          >
            Mulai Konsultasi
          </Link>
        </nav>
      </div>
    </header>
  );
}
