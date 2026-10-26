import type { KonsultasiStatus, JenisKelaminRead } from '@/schemas/shared';

export interface AggregateInput {
  readonly waktu: Date;
  readonly umur: number;
  readonly jenisKelamin: JenisKelaminRead;
  readonly status: KonsultasiStatus;
  readonly adaRedFlag: boolean;
  readonly hasil: ReadonlyArray<{ readonly penyakitId: string; readonly penyakitNama: string; readonly persen: number }>;
}

export interface Kpis {
  readonly total: number;
  readonly denganTandaBahaya: number;
  readonly belumCukup: number;
  readonly rataRataTeratasPersen: number;
}

export interface Rasio<K extends string = string> {
  readonly key: K;
  readonly label: string;
  readonly count: number;
  readonly ratio: number;
}

export interface Bar<K extends string = string> {
  readonly key: K;
  readonly label: string;
  readonly value: number;
}

export const UMUR_GROUPS: ReadonlyArray<{ key: string; label: string; min: number; max: number }> = [
  { key: '18-24', label: '18–24', min: 18, max: 24 },
  { key: '25-34', label: '25–34', min: 25, max: 34 },
  { key: '35-44', label: '35–44', min: 35, max: 44 },
  { key: '45-54', label: '45–54', min: 45, max: 54 },
  { key: '55-64', label: '55–64', min: 55, max: 64 },
  { key: '65+', label: '≥65', min: 65, max: 999 },
];

export function computeKpis(items: readonly AggregateInput[]): Kpis {
  const total = items.length;
  const denganTandaBahaya = items.filter((i) => i.adaRedFlag).length;
  const belumCukup = items.filter((i) => i.status === 'belum_cukup').length;
  const withTop = items.filter((i) => i.hasil.length > 0 && i.hasil[0]!.persen > 0);
  const rataRataTeratasPersen =
    withTop.length > 0
      ? withTop.reduce((sum, i) => sum + i.hasil[0]!.persen, 0) / withTop.length
      : 0;
  return { total, denganTandaBahaya, belumCukup, rataRataTeratasPersen };
}

export function rasioJenisKelamin(items: readonly AggregateInput[]): ReadonlyArray<Rasio<JenisKelaminRead>> {
  const labels: Record<JenisKelaminRead, string> = {
    L: 'Laki-laki',
    P: 'Perempuan',
    T: 'Tidak diketahui',
  };
  const counts: Record<JenisKelaminRead, number> = { L: 0, P: 0, T: 0 };
  for (const item of items) counts[item.jenisKelamin] += 1;
  const total = items.length || 1;
  const keys: JenisKelaminRead[] = counts.T > 0 ? ['L', 'P', 'T'] : ['L', 'P'];
  return keys.map((key) => ({
    key,
    label: labels[key],
    count: counts[key],
    ratio: counts[key] / total,
  }));
}

export function kelompokUmur(items: readonly AggregateInput[]): ReadonlyArray<Bar> {
  const counts: Record<string, number> = Object.fromEntries(UMUR_GROUPS.map((g) => [g.key, 0]));
  for (const item of items) {
    const group = UMUR_GROUPS.find((g) => item.umur >= g.min && item.umur <= g.max);
    if (group) counts[group.key] = (counts[group.key] ?? 0) + 1;
  }
  return UMUR_GROUPS.map((g) => ({ key: g.key, label: g.label, value: counts[g.key] ?? 0 }));
}

export function distribusiPenyakitTeratas(
  items: readonly AggregateInput[],
  limit = 10,
): ReadonlyArray<Bar> {
  const counts = new Map<string, { nama: string; count: number }>();
  let belumCukup = 0;
  for (const item of items) {
    if (item.status === 'belum_cukup' || item.hasil.length === 0) {
      belumCukup += 1;
      continue;
    }
    const top = item.hasil[0]!;
    const existing = counts.get(top.penyakitId);
    counts.set(top.penyakitId, { nama: top.penyakitNama, count: (existing?.count ?? 0) + 1 });
  }
  const bars: Bar[] = [...counts.entries()]
    .map(([key, { nama, count }]) => ({ key, label: nama, value: count }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
  if (belumCukup > 0) {
    bars.push({ key: '__belum_cukup', label: 'Indikasi belum cukup', value: belumCukup });
  }
  return bars;
}

function startOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

export interface TrendPoint {
  readonly weekStart: Date;
  readonly weekLabel: string;
  readonly count: number;
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'] as const;

function labelForWeek(d: Date): string {
  return `${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`;
}

export function trenPerMinggu(items: readonly AggregateInput[]): ReadonlyArray<TrendPoint> {
  const map = new Map<number, number>();
  for (const item of items) {
    const key = startOfWeek(item.waktu).getTime();
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([key, count]) => {
      const d = new Date(key);
      return { weekStart: d, weekLabel: labelForWeek(d), count };
    });
}

export function penyakitTerbanyak(items: readonly AggregateInput[]): { nama: string; count: number } | null {
  const dist = distribusiPenyakitTeratas(items, 1);
  const first = dist.find((d) => d.key !== '__belum_cukup');
  return first ? { nama: first.label, count: first.value } : null;
}

export function rataRataUmur(items: readonly AggregateInput[]): number {
  if (items.length === 0) return 0;
  return items.reduce((sum, i) => sum + i.umur, 0) / items.length;
}
