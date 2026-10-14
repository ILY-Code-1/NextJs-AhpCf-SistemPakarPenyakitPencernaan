import { Card } from '@/components/ui/Card';

export default function AdminLaporanPage() {
  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="text-title text-primary-900">Laporan insight</h1>
        <p className="text-caption text-text-muted">
          Distribusi penyakit, rasio jenis kelamin, kelompok umur, dan tren mingguan.
        </p>
      </header>
      <Card padding="lg">
        <p className="text-base text-text-muted">
          Grafik insight akan diimplementasikan di Step 10 bersama Riwayat.
        </p>
      </Card>
    </div>
  );
}
