'use client';

import { Grid3x3 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { getDb } from '@/lib/firebase/client';
import { listGejala } from '@/repositories/gejala.repo';
import { listPenyakit } from '@/repositories/penyakit.repo';
import { pairKey } from '@/core/ahp/matrix';
import type { GejalaWithId } from '@/schemas/gejala';
import type { PenyakitWithId } from '@/schemas/penyakit';
import { HasilPerhitunganPanel } from '@/features/admin/ahp/components/HasilPerhitunganPanel';
import { MatriksLengkapDrawer } from '@/features/admin/ahp/components/MatriksLengkapDrawer';
import { SaatyLegend } from '@/features/admin/ahp/components/SaatyLegend';
import { SaatyScaleRow } from '@/features/admin/ahp/components/SaatyScaleRow';
import { useAdminAhp } from '@/features/admin/ahp/hooks/useAdminAhp';

export default function AdminAhpPage() {
  const [penyakitList, setPenyakitList] = useState<PenyakitWithId[]>([]);
  const [gejalaList, setGejalaList] = useState<GejalaWithId[]>([]);
  const [listError, setListError] = useState<string | null>(null);
  const [penyakitId, setPenyakitId] = useState<string>('');
  const [matriksOpen, setMatriksOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const ahp = useAdminAhp({ penyakitId: penyakitId || null });

  useEffect(() => {
    (async () => {
      try {
        const db = getDb();
        const [p, g] = await Promise.all([listPenyakit(db), listGejala(db)]);
        setPenyakitList(p);
        setGejalaList(g);
      } catch (err) {
        setListError(err instanceof Error ? err.message : String(err));
      }
    })();
  }, []);

  const gejalaNameLookup = useMemo(() => {
    const map = new Map(gejalaList.map((g) => [g.id, g.nama]));
    return (id: string) => map.get(id) ?? id;
  }, [gejalaList]);

  const pairs = useMemo(() => {
    const out: Array<{ i: number; j: number; idI: string; idJ: string; key: string }> = [];
    const ids = ahp.gejalaIds;
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        out.push({ i, j, idI: ids[i]!, idJ: ids[j]!, key: pairKey(ids[i]!, ids[j]!) });
      }
    }
    return out;
  }, [ahp.gejalaIds]);

  const worstKey = ahp.computed?.worstPair
    ? pairKey(ahp.computed.worstPair.idI, ahp.computed.worstPair.idJ)
    : null;
  const isInconsistent = ahp.computed ? !ahp.computed.konsisten : false;
  const canCompute = ahp.gejalaIds.length >= 2;

  async function handleSaveDraft() {
    try {
      await ahp.saveDraft();
      setNotice('Draft tersimpan.');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : String(err));
    }
  }

  async function handleSavePublish() {
    try {
      await ahp.savePublish();
      setNotice(null);
      await Swal.fire({
        icon: 'success',
        title: 'Bobot dipublikasikan',
        text: 'Bobot tersimpan dan dipublikasikan. Status penyakit: konsisten.',
        confirmButtonText: 'Mengerti',
        confirmButtonColor: '#15803D',
      });
    } catch (err) {
      setNotice(null);
      await Swal.fire({
        icon: 'error',
        title: 'Gagal mempublikasikan bobot',
        text: err instanceof Error ? err.message : String(err),
        confirmButtonColor: '#B91C1C',
      });
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="text-title text-primary-900">Matriks AHP</h1>
        <p className="text-caption text-text-muted">
          Bandingkan tingkat kepentingan setiap pasangan gejala untuk satu penyakit.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="ahp-penyakit" className="text-caption-strong text-primary-900">
          Penyakit
        </label>
        <select
          id="ahp-penyakit"
          value={penyakitId}
          onChange={(e) => {
            setPenyakitId(e.currentTarget.value);
            setNotice(null);
          }}
          className="h-11 rounded-control border border-border bg-surface px-3 text-base text-primary-900 outline-none focus:border-primary-700"
        >
          <option value="">— Pilih penyakit —</option>
          {penyakitList.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nama} ({p.gejala.length} gejala)
            </option>
          ))}
        </select>
        <Button
          variant="outlined"
          leftIcon={<Grid3x3 className="h-4 w-4" />}
          disabled={!canCompute}
          onClick={() => setMatriksOpen(true)}
        >
          Lihat matriks lengkap
        </Button>
      </div>

      {listError ? (
        <p role="alert" className="text-caption text-danger">
          {listError}
        </p>
      ) : null}

      {!penyakitId ? (
        <p className="rounded-card border border-dashed border-border bg-surface p-6 text-center text-caption text-text-muted">
          Pilih penyakit untuk mulai menilai perbandingan berpasangan.
        </p>
      ) : ahp.loading ? (
        <p className="text-caption text-text-muted">Memuat data…</p>
      ) : ahp.error ? (
        <p role="alert" className="text-caption text-danger">
          {ahp.error}
        </p>
      ) : !canCompute ? (
        <Card padding="lg">
          <p className="text-base text-text-muted">
            Butuh minimal 2 gejala. Buka halaman <strong>Relasi</strong> untuk memilih gejala
            terlebih dahulu.
          </p>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr,320px]">
          <section className="flex flex-col gap-4">
            <SaatyLegend />
            <Card padding="md">
              <p className="mb-2 text-caption-strong text-primary-900">
                Perbandingan berpasangan
              </p>
              <p className="mb-4 text-caption text-text-muted">
                {ahp.gejalaIds.length} gejala · {pairs.length} pasangan
              </p>
              <div className="mb-3 flex items-center justify-between text-caption text-text-muted">
                <span>← kiri lebih penting</span>
                <span>Sama</span>
                <span>kanan lebih penting →</span>
              </div>
              <div className="flex flex-col gap-2">
                {pairs.map(({ idI, idJ, key }) => (
                  <SaatyScaleRow
                    key={key}
                    leftLabel={gejalaNameLookup(idI)}
                    rightLabel={gejalaNameLookup(idJ)}
                    value={ahp.pairs[key] ?? 1}
                    highlighted={isInconsistent && worstKey === key}
                    onChange={(v) => ahp.setPair(idI, idJ, v)}
                  />
                ))}
              </div>
              {isInconsistent && ahp.computed?.worstPair ? (
                <p className="mt-3 rounded-control border border-danger/40 bg-danger-bg/40 px-3 py-2 text-caption text-danger">
                  ⚠ Pasangan paling tidak konsisten: {gejalaNameLookup(ahp.computed.worstPair.idI)}{' '}
                  vs {gejalaNameLookup(ahp.computed.worstPair.idJ)}.
                </p>
              ) : null}
            </Card>
          </section>
          <aside className="flex flex-col gap-3">
            <HasilPerhitunganPanel
              computed={ahp.computed}
              ahpStatus={ahp.ahpStatus}
              saving={ahp.saving}
              gejalaNameLookup={gejalaNameLookup}
              onSaveDraft={() => void handleSaveDraft()}
              onSavePublish={() => void handleSavePublish()}
            />
            {notice ? (
              <p role="status" className="text-caption text-primary-700">
                {notice}
              </p>
            ) : null}
          </aside>
        </div>
      )}

      <MatriksLengkapDrawer
        open={matriksOpen}
        onClose={() => setMatriksOpen(false)}
        gejalaIds={ahp.gejalaIds}
        gejalaNameLookup={gejalaNameLookup}
        computed={ahp.computed}
      />
    </div>
  );
}
