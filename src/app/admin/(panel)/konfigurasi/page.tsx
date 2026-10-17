'use client';

import { useState } from 'react';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { AmbangCard } from '@/features/admin/konfigurasi/components/AmbangCard';
import { ModeCfCard } from '@/features/admin/konfigurasi/components/ModeCfCard';
import { PublikasiCard } from '@/features/admin/konfigurasi/components/PublikasiCard';
import { SkalaCfCard } from '@/features/admin/konfigurasi/components/SkalaCfCard';
import { TeksCard } from '@/features/admin/konfigurasi/components/TeksCard';
import { useAdminConfig } from '@/features/admin/konfigurasi/hooks/useAdminConfig';

export default function AdminKonfigurasiPage() {
  const cfg = useAdminConfig();
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSave() {
    try {
      await cfg.save();
      setNotice('Konfigurasi tersimpan.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : String(err));
    }
  }

  async function handlePublish() {
    setNotice(null);
    try {
      const snap = await cfg.publish();
      setNotice(`Berhasil memublikasikan v${snap.version}.`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : String(err));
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
          {notice ? (
            <p
              role="status"
              className="rounded-control bg-primary-50 px-4 py-2 text-caption text-primary-700"
            >
              {notice}
            </p>
          ) : null}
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
