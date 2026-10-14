import { Card } from '@/components/ui/Card';

export default function AdminRelasiPage() {
  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="text-title text-primary-900">Relasi penyakit–gejala</h1>
        <p className="text-caption text-text-muted">
          Centang gejala yang menjadi ciri penyakit. Bobot diisi otomatis dari Matriks AHP.
        </p>
      </header>
      <Card padding="lg">
        <p className="text-base text-text-muted">
          Fitur ini akan diimplementasikan di Step 8 bersama halaman Matriks AHP.
        </p>
      </Card>
    </div>
  );
}
