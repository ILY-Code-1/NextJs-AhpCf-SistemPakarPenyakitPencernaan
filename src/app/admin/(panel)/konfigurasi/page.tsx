import { Card } from '@/components/ui/Card';

export default function AdminKonfigurasiPage() {
  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="text-title text-primary-900">Konfigurasi</h1>
        <p className="text-caption text-text-muted">
          Mode CF, batas umur, ambang keyakinan, skala, dan teks sistem.
        </p>
      </header>
      <Card padding="lg">
        <p className="text-base text-text-muted">
          Konfigurasi dan tombol Publikasikan akan diimplementasikan di Step 9.
        </p>
      </Card>
    </div>
  );
}
