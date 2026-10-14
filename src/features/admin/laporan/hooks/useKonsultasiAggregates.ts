'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { getDb } from '@/lib/firebase/client';
import { toDate } from '@/lib/format';
import { listKonsultasi } from '@/repositories/konsultasi.repo';
import { listPenyakit } from '@/repositories/penyakit.repo';
import type { PenyakitWithId } from '@/schemas/penyakit';
import {
  computeKpis,
  distribusiPenyakitTeratas,
  kelompokUmur,
  penyakitTerbanyak,
  rasioJenisKelamin,
  rataRataUmur,
  trenPerMinggu,
  type AggregateInput,
  type Kpis,
} from '../aggregate';

const MAX_FETCH = 500;

export interface AggregatesData {
  readonly kpis: Kpis;
  readonly rasioJk: ReturnType<typeof rasioJenisKelamin>;
  readonly kelompokUmur: ReturnType<typeof kelompokUmur>;
  readonly distribusiPenyakit: ReturnType<typeof distribusiPenyakitTeratas>;
  readonly tren: ReturnType<typeof trenPerMinggu>;
  readonly penyakitTerbanyak: ReturnType<typeof penyakitTerbanyak>;
  readonly rataRataUmur: number;
  readonly sample: readonly AggregateInput[];
  readonly penyakit: readonly PenyakitWithId[];
}

export interface UseKonsultasiAggregatesResult {
  readonly data: AggregatesData | null;
  readonly loading: boolean;
  readonly error: string | null;
  reload(): Promise<void>;
}

export function useKonsultasiAggregates(): UseKonsultasiAggregatesResult {
  const [data, setData] = useState<AggregatesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const db = getDb();
      const [konsultasi, penyakit] = await Promise.all([
        listKonsultasi(db, { pageSize: MAX_FETCH }),
        listPenyakit(db),
      ]);
      const sample: AggregateInput[] = konsultasi.items.map((k) => ({
        waktu: toDate(k.waktu),
        umur: k.umur,
        jenisKelamin: k.jenisKelamin,
        status: k.status,
        adaRedFlag: k.adaRedFlag,
        hasil: k.hasil,
      }));
      setData({
        kpis: computeKpis(sample),
        rasioJk: rasioJenisKelamin(sample),
        kelompokUmur: kelompokUmur(sample),
        distribusiPenyakit: distribusiPenyakitTeratas(sample),
        tren: trenPerMinggu(sample),
        penyakitTerbanyak: penyakitTerbanyak(sample),
        rataRataUmur: rataRataUmur(sample),
        sample,
        penyakit,
      });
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

  return useMemo(() => ({ data, loading, error, reload }), [data, loading, error, reload]);
}
