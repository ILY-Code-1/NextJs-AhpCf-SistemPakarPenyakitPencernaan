import { Card } from '@/components/ui/Card';

export default function AdminAhpPage() {
  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="text-title text-primary-900">Matriks AHP</h1>
        <p className="text-caption text-text-muted">
          Bandingkan tingkat kepentingan setiap pasangan gejala untuk satu penyakit.
        </p>
      </header>
      <Card padding="lg">
        <p className="text-base text-text-muted">
          Fitur ini akan diimplementasikan di Step 8 bersama halaman Relasi.
        </p>
      </Card>
    </div>
  );
}
