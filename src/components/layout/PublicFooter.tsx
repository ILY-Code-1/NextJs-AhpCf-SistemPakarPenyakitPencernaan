import { Logo } from './Logo';

export function PublicFooter() {
  return (
    <footer className="mt-auto bg-primary-900 text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <Logo size="md" tone="dark" />
          <p className="max-w-md text-caption text-primary-50/80">
            Sistem pakar skrining awal keluhan pencernaan dengan metode AHP dan Certainty Factor.
          </p>
        </div>
        <p className="text-caption text-primary-50/70">
          Proyek tugas akhir · © 2026 Gut Analysis Lab
        </p>
      </div>
    </footer>
  );
}
