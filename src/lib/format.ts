import type { JenisKelaminRead, SkalaCfItem } from '@/schemas/shared';

const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
] as const;

export function formatPercent(value: number, digits = 0): string {
  if (!Number.isFinite(value)) return '0%';
  return `${value.toFixed(digits).replace('.', ',')}%`;
}

export function formatDateTime(d: Date): string {
  const dd = d.getDate();
  const bulan = BULAN[d.getMonth()] ?? '';
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${dd} ${bulan} ${yyyy}, ${hh}.${mm}`;
}

export function formatDateShort(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function formatJenisKelamin(jk: JenisKelaminRead): string {
  switch (jk) {
    case 'L': return 'Laki-laki';
    case 'P': return 'Perempuan';
    case 'T': return 'Tidak diketahui';
  }
}

export function formatUmur(umur: number | null): string {
  return umur !== null ? `${umur} tahun` : '—';
}

export function labelForSkala(skala: readonly SkalaCfItem[], nilai: number): string {
  const found = skala.find((item) => Math.abs(item.nilai - nilai) < 1e-9);
  return found ? found.label : `${nilai}`;
}

export function toDate(value: unknown): Date {
  if (value instanceof Date) return value;
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: unknown }).toDate === 'function'
  ) {
    return (value as { toDate(): Date }).toDate();
  }
  if (typeof value === 'number') return new Date(value);
  if (typeof value === 'string') {
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return new Date(0);
}

export function buildReportId(waktu: Date, suffix?: string): string {
  const yy = String(waktu.getFullYear()).slice(2);
  const mm = String(waktu.getMonth() + 1).padStart(2, '0');
  const dd = String(waktu.getDate()).padStart(2, '0');
  const tail = suffix
    ? suffix.replace(/[^A-Za-z0-9]/g, '').slice(-4).toUpperCase().padStart(4, '0')
    : String(waktu.getHours()).padStart(2, '0') + String(waktu.getMinutes()).padStart(2, '0');
  return `GAL-${yy}${mm}${dd}-${tail}`;
}
