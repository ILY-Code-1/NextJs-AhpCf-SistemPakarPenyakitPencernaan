import { Card } from '@/components/ui/Card';

export default function AdminRiwayatPage() {
  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="text-title text-primary-900">Riwayat konsultasi</h1>
        <p className="text-caption text-text-muted">Data anonim, tanpa nama pengguna.</p>
      </header>
      <Card padding="lg">
        <p className="text-base text-text-muted">
          Tabel riwayat berpaginasi + ekspor CSV akan diimplementasikan di Step 10.
        </p>
      </Card>
    </div>
  );
}
