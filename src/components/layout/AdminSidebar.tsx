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
}

export function AdminSidebar({ onSignOut }: AdminSidebarProps) {
  const pathname = usePathname() ?? '';
  return (
    <aside className="hidden min-h-screen w-60 flex-col border-r border-primary-900/20 bg-primary-900 text-white lg:flex">
      <div className="px-5 py-5">
        <Logo size="md" tone="dark" />
      </div>
      <nav aria-label="Menu admin" className="flex flex-1 flex-col gap-1 px-3 py-2">
        {ADMIN_MENU.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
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
          className="flex w-full items-center gap-3 rounded-control px-3 py-2 text-base text-primary-50/90 transition-colors hover:bg-primary-700/40"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Keluar
        </button>
      </div>
    </aside>
  );
}
