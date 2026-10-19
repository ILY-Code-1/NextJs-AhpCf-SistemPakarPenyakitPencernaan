'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Clock3,
  Grid3x3,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Settings,
  Share2,
  Siren,
  Stethoscope,
  X,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { Logo } from './Logo';

export interface AdminSidebarItem {
  readonly href: string;
  readonly label: string;
  readonly icon: LucideIcon;
}

export const ADMIN_MENU: readonly AdminSidebarItem[] = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/penyakit', label: 'Penyakit', icon: Stethoscope },
  { href: '/admin/gejala', label: 'Gejala', icon: ListChecks },
  { href: '/admin/relasi', label: 'Relasi', icon: Share2 },
  { href: '/admin/ahp', label: 'Matriks AHP', icon: Grid3x3 },
  { href: '/admin/tanda-bahaya', label: 'Tanda Bahaya', icon: Siren },
  { href: '/admin/konfigurasi', label: 'Konfigurasi', icon: Settings },
  { href: '/admin/riwayat', label: 'Riwayat', icon: Clock3 },
  { href: '/admin/laporan', label: 'Laporan', icon: BarChart3 },
];

export interface AdminSidebarProps {
  readonly onSignOut?: () => void;
  readonly mobileOpen?: boolean;
  readonly onMobileClose?: () => void;
}

export function AdminSidebar({ onSignOut, mobileOpen = false, onMobileClose }: AdminSidebarProps) {
  const pathname = usePathname() ?? '';
  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={onMobileClose}
          className="fixed inset-0 z-30 cursor-default bg-black/50 lg:hidden"
        />
      ) : null}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex min-h-screen w-60 flex-col border-r border-primary-900/20 bg-primary-900 text-white transition-transform duration-200',
          'lg:static lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <Logo size="md" tone="dark" />
          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Tutup menu"
            className="rounded-control p-1.5 text-white/80 transition-colors hover:bg-primary-700/40 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Menu admin" className="flex flex-1 flex-col gap-1 px-3 py-2">
          {ADMIN_MENU.map((item) => {
            const active = pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onMobileClose}
                className={cn(
                  'flex items-center gap-3 rounded-control px-3 py-2 text-base transition-colors',
                  active
                    ? 'bg-primary-700 text-white'
                    : 'text-primary-50/90 hover:bg-primary-700/40',
                )}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-primary-700/40 p-3">
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center justify-center gap-2 rounded-control bg-danger px-3 py-2 text-base font-semibold text-white transition-colors hover:brightness-95"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
}
