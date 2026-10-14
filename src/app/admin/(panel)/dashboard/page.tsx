import { Card } from '@/components/ui/Card';

export default function AdminDashboardPage() {
  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="text-title text-primary-900">Dashboard</h1>
        <p className="text-caption text-text-muted">
          Ringkasan konsultasi, status matriks AHP, dan kartu angka terbaru.
        </p>
      </header>
      <Card padding="lg">
        <p className="text-base text-text-muted">
          Dashboard akan diimplementasikan di Step 10 (riwayat & laporan). Untuk sekarang, pakai
          menu di kiri untuk mengelola Penyakit, Gejala, dan Tanda Bahaya.
        </p>
      </Card>
    </div>
  );
}
