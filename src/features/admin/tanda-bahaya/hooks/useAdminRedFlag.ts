'use client';

import { useCallback, useEffect, useState } from 'react';
import { getDb } from '@/lib/firebase/client';
import {
  createRedFlag,
  listRedFlag,
  setRedFlagAktif,
  upsertRedFlag,
} from '@/repositories/red-flag.repo';
import type { RedFlag, RedFlagWithId } from '@/schemas/red-flag';

export interface RedFlagFormFields {
  readonly nama: string;
  readonly pertanyaanAwam: string;
  readonly kelompok: string | null;
  readonly aktif: boolean;
}

export interface AdminRedFlagListState {
  readonly items: readonly RedFlagWithId[];
  readonly loading: boolean;
  readonly error: string | null;
  reload(): Promise<void>;
  create(fields: RedFlagFormFields): Promise<void>;
  update(id: string, fields: RedFlagFormFields): Promise<void>;
  setAktif(id: string, aktif: boolean): Promise<void>;
}

function nextUrutan(items: readonly RedFlagWithId[]): number {
  return items.reduce((max, item) => Math.max(max, item.urutan), 0) + 1;
}

export function useAdminRedFlag(): AdminRedFlagListState {
  const [items, setItems] = useState<RedFlagWithId[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listRedFlag(getDb()));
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
    async (fields: RedFlagFormFields) => {
      const payload: RedFlag = {
        nama: fields.nama,
        pertanyaanAwam: fields.pertanyaanAwam,
        kelompok: fields.kelompok,
        urutan: nextUrutan(items),
        aktif: fields.aktif,
      };
      await createRedFlag(getDb(), payload);
      await reload();
    },
    [items, reload],
  );

  const update = useCallback(
    async (id: string, fields: RedFlagFormFields) => {
      const existing = items.find((item) => item.id === id);
      if (!existing) throw new Error('Tanda bahaya tidak ditemukan');
      const payload: RedFlag = {
        nama: fields.nama,
        pertanyaanAwam: fields.pertanyaanAwam,
        kelompok: fields.kelompok,
        urutan: existing.urutan,
        aktif: fields.aktif,
      };
      await upsertRedFlag(getDb(), id, payload);
      await reload();
    },
    [items, reload],
  );

  const setAktif = useCallback(
    async (id: string, aktif: boolean) => {
      await setRedFlagAktif(getDb(), id, aktif);
      setItems((prev) => prev.map((it) => (it.id === id ? { ...it, aktif } : it)));
    },
    [],
  );

  return { items, loading, error, reload, create, update, setAktif };
}
