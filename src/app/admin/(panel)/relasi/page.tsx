'use client';

import { Lock, TriangleAlert } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Table, TBody, Td, Th, THead, Tr } from '@/components/ui/Table';
import {
  MAX_GEJALA_PER_PENYAKIT_RECOMMENDED,
  MIN_GEJALA_PER_PENYAKIT,
} from '@/core/constants';
import { useAdminRelasi } from '@/features/admin/relasi/hooks/useAdminRelasi';

export default function AdminRelasiPage() {
  const admin = useAdminRelasi();
  const [penyakitId, setPenyakitId] = useState<string>('');
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  const penyakit = useMemo(
    () => admin.penyakitList.find((p) => p.id === penyakitId) ?? null,
    [admin.penyakitList, penyakitId],
  );

  useEffect(() => {
    if (!penyakit) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelected({});
      return;
    }
    const next: Record<string, boolean> = {};
    for (const g of penyakit.gejala) next[g.gejalaId] = true;
    setSelected(next);
  }, [penyakit]);

  const bobotMap = useMemo(() => {
    const map = new Map<string, number>();
    if (penyakit) for (const g of penyakit.gejala) map.set(g.gejalaId, g.bobotAhp);
    return map;
  }, [penyakit]);

  const selectedCount = Object.values(selected).filter(Boolean).length;
  const belowMin = selectedCount < MIN_GEJALA_PER_PENYAKIT;
  const aboveRecommended = selectedCount > MAX_GEJALA_PER_PENYAKIT_RECOMMENDED;

  async function handleSave() {
    if (!penyakit || saving) return;
    setSaving(true);
    try {
      const ids = Object.entries(selected)
        .filter(([, v]) => v)
        .map(([id]) => id);
      const { changed } = await admin.savePenyakitRelasi(penyakit.id, ids);
      if (changed) {
        await Swal.fire({
          icon: 'success',
          title: 'Relasi tersimpan',
          text: 'Matriks AHP ditandai kedaluwarsa — buka halaman Matriks AHP untuk mengisi ulang.',
          confirmButtonText: 'Mengerti',
          confirmButtonColor: '#15803D',
        });
      } else {
        await Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'info',
          title: 'Tidak ada perubahan.',
          showConfirmButton: false,
          timer: 1500,
          timerProgressBar: true,
        });
      }
    } catch (err) {
      await Swal.fire({
        icon: 'error',
        title: 'Gagal menyimpan relasi',
        text: err instanceof Error ? err.message : String(err),
        confirmButtonColor: '#B91C1C',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="text-title text-primary-900">Relasi penyakit–gejala</h1>
        <p className="text-caption text-text-muted">
          Centang gejala yang menjadi ciri penyakit. Bobot diisi otomatis dari Matriks AHP.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <label className="text-caption-strong text-primary-900" htmlFor="penyakit-select">
          Penyakit
        </label>
        <select
          id="penyakit-select"
          value={penyakitId}
          onChange={(e) => setPenyakitId(e.currentTarget.value)}
          className="h-11 rounded-control border border-border bg-surface px-3 text-base text-primary-900 outline-none focus:border-primary-700"
        >
          <option value="">— Pilih penyakit —</option>
          {admin.penyakitList.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nama}
            </option>
          ))}
        </select>
        {penyakit ? (
          <span className="text-caption text-text-muted">
            {selectedCount} gejala dipilih · batas {MIN_GEJALA_PER_PENYAKIT}–
            {MAX_GEJALA_PER_PENYAKIT_RECOMMENDED}
          </span>
        ) : null}
      </div>

      {admin.loading ? (
        <p className="text-caption text-text-muted">Memuat data…</p>
      ) : admin.error ? (
        <p role="alert" className="text-caption text-danger">
          {admin.error}
        </p>
      ) : !penyakit ? (
        <p className="rounded-card border border-dashed border-border bg-surface p-6 text-center text-caption text-text-muted">
          Pilih penyakit untuk mulai mengatur relasi.
        </p>
      ) : (
        <>
          {(belowMin || aboveRecommended) && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-card border border-warning/40 bg-warning-bg/50 p-4"
            >
              <TriangleAlert className="h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
              <div className="flex flex-col gap-1 text-base text-warning">
                <strong>
                  {belowMin
                    ? `Gejala kurang dari ${MIN_GEJALA_PER_PENYAKIT}`
                    : `Gejala lebih dari ${MAX_GEJALA_PER_PENYAKIT_RECOMMENDED}`}
                </strong>
                <span>
                  {penyakit.nama} baru memiliki {selectedCount} gejala. Pilih {MIN_GEJALA_PER_PENYAKIT}
                  {' '}sampai {MAX_GEJALA_PER_PENYAKIT_RECOMMENDED} gejala agar matriks AHP dapat
                  diisi dan penyakit ini dapat dipakai dalam skrining.
                </span>
              </div>
            </div>
          )}

          <Table>
            <THead>
              <Tr>
                <Th className="w-10" />
                <Th className="w-20">Kode</Th>
                <Th>Nama · Pertanyaan awam</Th>
                <Th className="w-28 text-right">Bobot (dari AHP)</Th>
              </Tr>
            </THead>
            <TBody>
              {admin.gejalaList.map((g) => {
                const checked = Boolean(selected[g.id]);
                const bobot = bobotMap.get(g.id);
                return (
                  <Tr key={g.id}>
                    <Td>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const checkedNext = e.currentTarget.checked;
                          setSelected((s) => ({ ...s, [g.id]: checkedNext }));
                        }}
                        aria-label={`Pilih ${g.nama}`}
                        className="h-5 w-5 rounded border-border text-primary-700 focus:ring-primary-700"
                      />
                    </Td>
                    <Td>
                      <code className="text-caption-strong text-primary-900">{g.kode}</code>
                    </Td>
                    <Td>
                      <p className="text-base text-primary-900">{g.nama}</p>
                      <p className="line-clamp-2 text-caption text-text-muted">{g.pertanyaanAwam}</p>
                    </Td>
                    <Td className="text-right">
                      <div className="inline-flex items-center justify-end gap-1 text-caption-strong text-text-muted">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        {bobot !== undefined && penyakit.ahpStatus === 'konsisten'
                          ? bobot.toFixed(3).replace('.', ',')
                          : '—'}
                      </div>
                    </Td>
                  </Tr>
                );
              })}
            </TBody>
          </Table>

          <div className="flex items-center justify-between gap-3">
            <p className="text-caption text-text-muted">
              Status Matriks AHP: <Badge tone={penyakit.ahpStatus === 'konsisten' ? 'success' : penyakit.ahpStatus === 'tidak_konsisten' ? 'danger' : penyakit.ahpStatus === 'kedaluwarsa' ? 'warning' : 'muted'}>{penyakit.ahpStatus.replace('_', ' ')}</Badge>
            </p>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Menyimpan…' : 'Simpan relasi'}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
