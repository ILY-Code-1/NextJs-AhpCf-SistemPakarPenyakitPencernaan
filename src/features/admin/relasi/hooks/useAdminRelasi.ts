'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { getDb } from '@/lib/firebase/client';
import { listGejala } from '@/repositories/gejala.repo';
import { listPenyakit, patchPenyakit } from '@/repositories/penyakit.repo';
import type { GejalaWithId } from '@/schemas/gejala';
import type { PenyakitWithId } from '@/schemas/penyakit';

export interface AdminRelasiState {
  readonly loading: boolean;
  readonly error: string | null;
  readonly penyakitList: readonly PenyakitWithId[];
  readonly gejalaList: readonly GejalaWithId[];
  reload(): Promise<void>;
  savePenyakitRelasi(
    penyakitId: string,
    selectedGejalaIds: readonly string[],
  ): Promise<{ changed: boolean }>;
}

export function useAdminRelasi(): AdminRelasiState {
  const [penyakitList, setPenyakitList] = useState<PenyakitWithId[]>([]);
  const [gejalaList, setGejalaList] = useState<GejalaWithId[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const db = getDb();
      const [penyakit, gejala] = await Promise.all([listPenyakit(db), listGejala(db)]);
      setPenyakitList(penyakit);
      setGejalaList(gejala.filter((g) => g.aktif));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  const savePenyakitRelasi = useCallback(
    async (penyakitId: string, selectedGejalaIds: readonly string[]) => {
      const penyakit = penyakitList.find((p) => p.id === penyakitId);
      if (!penyakit) throw new Error('Penyakit tidak ditemukan');
      const existingIds = new Set(penyakit.gejala.map((g) => g.gejalaId));
      const nextIds = new Set(selectedGejalaIds);
      const changed =
        existingIds.size !== nextIds.size ||
        selectedGejalaIds.some((id) => !existingIds.has(id)) ||
        [...existingIds].some((id) => !nextIds.has(id));

      const existingMap = new Map(penyakit.gejala.map((g) => [g.gejalaId, g.bobotAhp]));
      const nextGejala = selectedGejalaIds.map((id) => ({
        gejalaId: id,
        bobotAhp: changed ? 0 : existingMap.get(id) ?? 0,
      }));

      await patchPenyakit(getDb(), penyakitId, {
        gejala: nextGejala,
        ...(changed ? { ahpStatus: 'kedaluwarsa' as const } : {}),
      });
      await reload();
      return { changed };
    },
    [penyakitList, reload],
  );

  return useMemo(
    () => ({ loading, error, penyakitList, gejalaList, reload, savePenyakitRelasi }),
    [loading, error, penyakitList, gejalaList, reload, savePenyakitRelasi],
  );
}
