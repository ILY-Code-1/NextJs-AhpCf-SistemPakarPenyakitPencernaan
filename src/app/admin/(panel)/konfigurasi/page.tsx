'use client';

import { Save } from 'lucide-react';
import Swal from 'sweetalert2';
import { Button } from '@/components/ui/Button';
import { AmbangCard } from '@/features/admin/konfigurasi/components/AmbangCard';
import { ModeCfCard } from '@/features/admin/konfigurasi/components/ModeCfCard';
import { PublikasiCard } from '@/features/admin/konfigurasi/components/PublikasiCard';
import { SkalaCfCard } from '@/features/admin/konfigurasi/components/SkalaCfCard';
import { TeksCard } from '@/features/admin/konfigurasi/components/TeksCard';
import { useAdminConfig } from '@/features/admin/konfigurasi/hooks/useAdminConfig';

export default function AdminKonfigurasiPage() {
  const cfg = useAdminConfig();

  async function handleSave() {
    const confirm = await Swal.fire({
      title: 'Simpan konfigurasi?',
      text: 'Perubahan akan menggantikan konfigurasi aktif yang dipakai saat ini.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Simpan',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#15803D',
      cancelButtonColor: '#475569',
      reverseButtons: true,
      focusCancel: true,
    });
    if (!confirm.isConfirmed) return;
    try {
      await cfg.save();
      void Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: 'Konfigurasi tersimpan.',
        showConfirmButton: false,
        timer: 1500,
        timerProgressBar: true,
      });
    } catch (err) {
      await Swal.fire({
        icon: 'error',
        title: 'Gagal menyimpan konfigurasi',
        text: err instanceof Error ? err.message : String(err),
        confirmButtonColor: '#B91C1C',
      });
    }
  }

  async function handlePublish() {
    const confirm = await Swal.fire({
      title: 'Publikasikan konfigurasi?',
      text: 'Snapshot KB baru akan dibuat dan langsung dipakai oleh seluruh konsultasi berikutnya. Aksi ini tidak dapat dibatalkan.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Publikasikan',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#B91C1C',
      cancelButtonColor: '#475569',
      reverseButtons: true,
      focusCancel: true,
    });
    if (!confirm.isConfirmed) return;
    try {
      const snap = await cfg.publish();
      await Swal.fire({
        icon: 'success',
        title: 'Konfigurasi dipublikasikan',
        text: `Snapshot KB v${snap.version} berhasil dibuat dan dipakai oleh konsultasi baru.`,
        confirmButtonText: 'Mengerti',
        confirmButtonColor: '#15803D',
      });
    } catch (err) {
      await Swal.fire({
        icon: 'error',
        title: 'Gagal mempublikasikan konfigurasi',
        text: err instanceof Error ? err.message : String(err),
        confirmButtonColor: '#B91C1C',
      });
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-title text-primary-900">Konfigurasi</h1>
          <p className="text-caption text-text-muted">
            Mode CF, batas umur, ambang keyakinan, skala, dan teks sistem.
          </p>
        </div>
        <Button onClick={() => void handleSave()} disabled={cfg.saving} leftIcon={<Save className="h-4 w-4" />}>
          {cfg.saving ? 'Menyimpan…' : 'Simpan konfigurasi'}
        </Button>
      </header>

      {cfg.loading ? (
        <p className="text-caption text-text-muted">Memuat konfigurasi…</p>
      ) : (
        <div className="flex flex-col gap-5">
          <ModeCfCard
            value={cfg.form.cfPakarMode}
            onChange={(v) => cfg.update('cfPakarMode', v)}
          />
          <AmbangCard
            batasUmur={cfg.form.batasUmur}
            umurWaspada={cfg.form.umurWaspada}
            ambangMinimum={cfg.form.ambangMinimum}
            ambangSelisih={cfg.form.ambangSelisih}
            topN={cfg.form.topN}
            onChange={(patch) => {
              if (patch.batasUmur !== undefined) cfg.update('batasUmur', patch.batasUmur);
              if (patch.umurWaspada !== undefined) cfg.update('umurWaspada', patch.umurWaspada);
              if (patch.ambangMinimum !== undefined) cfg.update('ambangMinimum', patch.ambangMinimum);
              if (patch.ambangSelisih !== undefined) cfg.update('ambangSelisih', patch.ambangSelisih);
              if (patch.topN !== undefined) cfg.update('topN', patch.topN);
            }}
          />
          <SkalaCfCard items={cfg.form.skalaCfUser} onChange={cfg.updateSkala} />
          <TeksCard
            teksDisclaimer={cfg.form.teksDisclaimer}
            teksTandaBahaya={cfg.form.teksTandaBahaya}
            teksPeringatanUmur={cfg.form.teksPeringatanUmur}
            teksPeringatanLama={cfg.form.teksPeringatanLama}
            tanyaLamaKeluhan={cfg.form.tanyaLamaKeluhan}
            batasLamaKeluhanHari={cfg.form.batasLamaKeluhanHari}
            onChange={(patch) => {
              if (patch.teksDisclaimer !== undefined) cfg.update('teksDisclaimer', patch.teksDisclaimer);
              if (patch.teksTandaBahaya !== undefined) cfg.update('teksTandaBahaya', patch.teksTandaBahaya);
              if (patch.teksPeringatanUmur !== undefined)
                cfg.update('teksPeringatanUmur', patch.teksPeringatanUmur);
              if (patch.teksPeringatanLama !== undefined)
                cfg.update('teksPeringatanLama', patch.teksPeringatanLama);
              if (patch.tanyaLamaKeluhan !== undefined) cfg.update('tanyaLamaKeluhan', patch.tanyaLamaKeluhan);
              if (patch.batasLamaKeluhanHari !== undefined)
                cfg.update('batasLamaKeluhanHari', patch.batasLamaKeluhanHari);
            }}
          />
          <PublikasiCard
            kbVersion={cfg.kbVersion}
            publishing={cfg.publishing}
            lastPublish={cfg.lastPublish}
            onPublish={() => void handlePublish()}
          />
          {cfg.error ? (
            <p
              role="alert"
              className="rounded-control border border-danger/40 bg-danger-bg/40 px-4 py-2 text-caption text-danger"
            >
              {cfg.error}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
