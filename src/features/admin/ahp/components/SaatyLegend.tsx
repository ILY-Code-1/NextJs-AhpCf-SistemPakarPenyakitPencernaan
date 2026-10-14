import { Card } from '@/components/ui/Card';

const ENTRIES: ReadonlyArray<{ value: string; label: string }> = [
  { value: '1', label: 'Sama penting' },
  { value: '3', label: 'Sedikit lebih penting' },
  { value: '5', label: 'Lebih penting' },
  { value: '7', label: 'Sangat lebih penting' },
  { value: '9', label: 'Mutlak lebih penting' },
  { value: '2, 4, 6, 8', label: 'Nilai antara' },
];

export function SaatyLegend() {
  return (
    <Card padding="md" className="bg-primary-50/60">
      <p className="mb-2 text-caption-strong text-primary-900">Perbandingan berpasangan</p>
      <ul className="grid grid-cols-1 gap-x-6 gap-y-1 text-caption text-primary-900 sm:grid-cols-2">
        {ENTRIES.map((e) => (
          <li key={e.value} className="flex items-start gap-2">
            <span className="w-16 text-caption-strong text-primary-700">{e.value}</span>
            <span>{e.label}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
