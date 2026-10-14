'use client';

import { Card } from '@/components/ui/Card';
import { Table, TBody, Td, Th, THead, Tr } from '@/components/ui/Table';
import type { SkalaCfItem } from '@/schemas/shared';

export interface SkalaCfCardProps {
  readonly items: readonly SkalaCfItem[];
  readonly onChange: (index: number, patch: Partial<SkalaCfItem>) => void;
}

function toNumber01(value: string, fallback: number): number {
  const normalized = value.replace(',', '.');
  const n = Number.parseFloat(normalized);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(1, n));
}

export function SkalaCfCard({ items, onChange }: SkalaCfCardProps) {
  return (
    <Card
      padding="lg"
      title="Skala keyakinan pengguna"
      subtitle="Label dan nilai (0..1) yang muncul sebagai chip di form gejala."
    >
      <Table>
        <THead>
          <Tr>
            <Th className="w-16">Urutan</Th>
            <Th>Label</Th>
            <Th className="w-32">Nilai (0..1)</Th>
          </Tr>
        </THead>
        <TBody>
          {items.map((item, index) => (
            <Tr key={index}>
              <Td className="text-caption-strong">{index + 1}</Td>
              <Td>
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => onChange(index, { label: e.currentTarget.value })}
                  className="h-10 w-full rounded-control border border-border bg-surface px-3 text-base text-primary-900 outline-none focus:border-primary-700"
                />
              </Td>
              <Td>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="1"
                  value={item.nilai}
                  onChange={(e) =>
                    onChange(index, { nilai: toNumber01(e.currentTarget.value, item.nilai) })
                  }
                  className="h-10 w-full rounded-control border border-border bg-surface px-3 text-right text-base text-primary-900 outline-none focus:border-primary-700"
                />
              </Td>
            </Tr>
          ))}
        </TBody>
      </Table>
      <p className="mt-3 text-caption text-text-muted">
        Nilai 0 = Tidak merasakan, 1 = Sangat yakin. Nilai di antaranya mencerminkan tingkat keyakinan menengah.
      </p>
    </Card>
  );
}
