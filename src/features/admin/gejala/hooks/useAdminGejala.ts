'use client';

import { useCallback, useEffect, useState } from 'react';
import { getDb } from '@/lib/firebase/client';
import {
  createGejala,
  listGejala,
  setGejalaAktif,
  upsertGejala,
} from '@/repositories/gejala.repo';
import type { Gejala, GejalaWithId } from '@/schemas/gejala';

export interface GejalaFormFields {
  readonly kode: string;
  readonly nama: string;
  readonly pertanyaanAwam: string;
  readonly kelompok: string | null;
}

export interface AdminGejalaListState {
  readonly items: readonly GejalaWithId[];
  readonly loading: boolean;
  readonly error: string | null;
  reload(): Promise<void>;
  create(fields: GejalaFormFields): Promise<void>;
  update(id: string, fields: GejalaFormFields): Promise<void>;
  setAktif(id: string, aktif: boolean): Promise<void>;
}

function nextUrutan(items: readonly GejalaWithId[]): number {
  return items.reduce((max, item) => Math.max(max, item.urutan), 0) + 1;
}

export function useAdminGejala(): AdminGejalaListState {
  const [items, setItems] = useState<GejalaWithId[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listGejala(getDb()));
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
    async (fields: GejalaFormFields) => {
      const payload: Gejala = {
        kode: fields.kode,
        nama: fields.nama,
        pertanyaanAwam: fields.pertanyaanAwam,
        urutan: nextUrutan(items),
        kelompok: fields.kelompok ?? null,
        aktif: true,
      };
      await createGejala(getDb(), payload);
      await reload();
    },
    [items, reload],
  );

  const update = useCallback(
    async (id: string, fields: GejalaFormFields) => {
      const existing = items.find((item) => item.id === id);
      if (!existing) throw new Error('Gejala tidak ditemukan');
      const payload: Gejala = {
        kode: fields.kode,
        nama: fields.nama,
        pertanyaanAwam: fields.pertanyaanAwam,
        urutan: existing.urutan,
        kelompok: fields.kelompok ?? null,
        aktif: existing.aktif,
      };
      await upsertGejala(getDb(), id, payload);
      await reload();
    },
    [items, reload],
  );

  const setAktif = useCallback(
    async (id: string, aktif: boolean) => {
      await setGejalaAktif(getDb(), id, aktif);
      await reload();
    },
    [reload],
  );

  return { items, loading, error, reload, create, update, setAktif };
}
