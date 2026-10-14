'use client';

import { useCallback, useEffect, useState } from 'react';
import { getDb } from '@/lib/firebase/client';
import {
  createPenyakit,
  listPenyakit,
  patchPenyakit,
  setPenyakitAktif,
} from '@/repositories/penyakit.repo';
import type { Penyakit, PenyakitWithId } from '@/schemas/penyakit';

export interface AdminPenyakitListState {
  readonly items: readonly PenyakitWithId[];
  readonly loading: boolean;
  readonly error: string | null;
  reload(): Promise<void>;
  create(fields: PenyakitFormFields): Promise<void>;
  update(id: string, fields: PenyakitFormFields): Promise<void>;
  setAktif(id: string, aktif: boolean): Promise<void>;
}

export interface PenyakitFormFields {
  readonly nama: string;
  readonly deskripsi: string;
  readonly saran: string;
  readonly catatanHasil: string | null;
}

function nextUrutan(items: readonly PenyakitWithId[]): number {
  return items.reduce((max, item) => Math.max(max, item.urutan), 0) + 1;
}

export function useAdminPenyakit(): AdminPenyakitListState {
  const [items, setItems] = useState<PenyakitWithId[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await listPenyakit(getDb());
      setItems(list);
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

  const create = useCallback(
    async (fields: PenyakitFormFields) => {
      const payload: Penyakit = {
        nama: fields.nama,
        deskripsi: fields.deskripsi,
        saran: fields.saran,
        catatanHasil: fields.catatanHasil ?? null,
        urutan: nextUrutan(items),
        aktif: true,
        gejala: [],
        ahpStatus: 'belum_diisi',
      };
      await createPenyakit(getDb(), payload);
      await reload();
    },
    [items, reload],
  );

  const update = useCallback(
    async (id: string, fields: PenyakitFormFields) => {
      await patchPenyakit(getDb(), id, {
        nama: fields.nama,
        deskripsi: fields.deskripsi,
        saran: fields.saran,
        catatanHasil: fields.catatanHasil ?? null,
      });
      await reload();
    },
    [reload],
  );

  const setAktif = useCallback(
    async (id: string, aktif: boolean) => {
      await setPenyakitAktif(getDb(), id, aktif);
      await reload();
    },
    [reload],
  );

  return { items, loading, error, reload, create, update, setAktif };
}
