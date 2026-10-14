'use client';

import { Drawer } from '@/components/ui/Drawer';
import { cn } from '@/lib/cn';
import type { AhpComputed } from '../hooks/useAdminAhp';

const EPS = 1e-9;

export interface MatriksLengkapDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly gejalaIds: readonly string[];
  readonly gejalaNameLookup: (id: string) => string;
  readonly computed: AhpComputed | null;
}

function formatCell(v: number): string {
  if (!Number.isFinite(v)) return '—';
  if (Math.abs(v - Math.round(v)) < EPS) return String(Math.round(v));
  const inv = 1 / v;
  if (Math.abs(inv - Math.round(inv)) < EPS) return `1/${Math.round(inv)}`;
  return v.toFixed(2).replace('.', ',');
}

export function MatriksLengkapDrawer({
  open,
  onClose,
  gejalaIds,
  gejalaNameLookup,
  computed,
}: MatriksLengkapDrawerProps) {
  const worst = computed?.worstPair ?? null;
  const n = gejalaIds.length;
  return (
    <Drawer open={open} onClose={onClose} title={`Matriks lengkap (${n} × ${n})`} widthClassName="max-w-3xl">
      <p className="mb-4 text-caption text-text-muted">
        Baris dibandingkan terhadap kolom. Sel bawah diagonal adalah kebalikan 1/x dari atasnya.
      </p>
      {!computed ? (
        <p className="text-caption text-text-muted">Belum ada data untuk ditampilkan.</p>
      ) : (
        <div className="overflow-x-auto rounded-card border border-border">
          <table className="w-full border-collapse text-caption">
            <thead className="bg-surface-alt text-text-muted">
              <tr>
                <th className="px-2 py-2 text-left" scope="col">
                  Gejala
                </th>
                {gejalaIds.map((id) => (
                  <th key={id} className="px-2 py-2 text-center" scope="col">
                    {gejalaNameLookup(id)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {gejalaIds.map((rowId, i) => (
                <tr key={rowId}>
                  <th scope="row" className="bg-surface-alt px-2 py-2 text-left text-caption-strong">
                    {gejalaNameLookup(rowId)}
                  </th>
                  {gejalaIds.map((colId, j) => {
                    const highlight =
                      worst &&
                      ((worst.i === i && worst.j === j) || (worst.i === j && worst.j === i));
                    return (
                      <td
                        key={colId}
                        className={cn(
                          'px-2 py-2 text-center text-primary-900',
                          highlight && 'bg-danger-bg/60 text-danger font-semibold',
                          i === j && 'bg-primary-50/60',
                        )}
                      >
                        {formatCell(computed.matrix[i]?.[j] ?? 0)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Drawer>
  );
}
