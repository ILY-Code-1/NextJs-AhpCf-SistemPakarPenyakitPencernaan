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
    <header className="sticky top-0 z-20 border-b border-border bg-surface/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <Link
          href="/"
          aria-label="Beranda Gut Analysis Lab"
          className="transition-transform hover:-translate-y-0.5"
        >
          <Logo size="md" />
        </Link>
        <nav aria-label="Navigasi utama" className="hidden items-center gap-6 md:flex">
          <Link
            href="/#penyakit"
            className="relative text-base text-primary-900 transition-colors hover:text-primary-700 after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary-700 after:transition-transform hover:after:scale-x-100"
          >
            Penyakit
          </Link>
          <Link
            href="/#cara-menggunakan"
            className="relative text-base text-primary-900 transition-colors hover:text-primary-700 after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary-700 after:transition-transform hover:after:scale-x-100"
          >
            Cara menggunakan
          </Link>
          <Link
            href="/konsultasi/data-diri"
            className="group inline-flex h-12 items-center justify-center gap-2 rounded-control bg-primary-700 px-4 text-base font-semibold text-white shadow-[0_6px_18px_rgba(15,118,110,0.25)] transition-all hover:-translate-y-0.5 hover:bg-primary-900 hover:shadow-[0_10px_22px_rgba(15,118,110,0.35)]"
          >
            Mulai Konsultasi
          </Link>
        </nav>
      </div>
    </header>
  );
}
