'use client';

import { serverTimestamp } from 'firebase/firestore';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_AMBANG_MINIMUM,
  DEFAULT_AMBANG_SELISIH,
  DEFAULT_BATAS_LAMA_KELUHAN_HARI,
  DEFAULT_BATAS_UMUR,
  DEFAULT_CF_MODE,
  DEFAULT_SKALA_CF,
  DEFAULT_TANYA_LAMA_KELUHAN,
  DEFAULT_TEKS_DISCLAIMER,
  DEFAULT_TEKS_PERINGATAN_LAMA,
  DEFAULT_TEKS_PERINGATAN_UMUR,
  DEFAULT_TEKS_TANDA_BAHAYA,
  DEFAULT_TOP_N,
  DEFAULT_UMUR_WASPADA,
} from '@/core/constants';
import { buildSnapshot, type SnapshotOutput } from '@/core/snapshot/build-snapshot';
import { getDb } from '@/lib/firebase/client';
import { useAdminAuth } from '@/features/admin/auth/AdminAuthProvider';
import { getAppConfig, patchAppConfig, setAppConfig } from '@/repositories/config.repo';
import { listGejala } from '@/repositories/gejala.repo';
import { setCurrentKb } from '@/repositories/kb.repo';
import { listPenyakit } from '@/repositories/penyakit.repo';
import { listRedFlag } from '@/repositories/red-flag.repo';
import type { ConfigApp } from '@/schemas/config';
import type { CfMode, SkalaCfItem } from '@/schemas/shared';

export interface ConfigFormState {
  readonly cfPakarMode: CfMode;
  readonly batasUmur: number;
  readonly umurWaspada: number;
  readonly ambangMinimum: number;
  readonly ambangSelisih: number;
  readonly topN: number;
  readonly skalaCfUser: readonly SkalaCfItem[];
  readonly tanyaLamaKeluhan: boolean;
  readonly batasLamaKeluhanHari: number | null;
  readonly teksDisclaimer: string;
  readonly teksTandaBahaya: string;
  readonly teksPeringatanUmur: string;
  readonly teksPeringatanLama: string;
}

const DEFAULT_FORM: ConfigFormState = {
  cfPakarMode: DEFAULT_CF_MODE,
  batasUmur: DEFAULT_BATAS_UMUR,
  umurWaspada: DEFAULT_UMUR_WASPADA,
  ambangMinimum: DEFAULT_AMBANG_MINIMUM,
  ambangSelisih: DEFAULT_AMBANG_SELISIH,
  topN: DEFAULT_TOP_N,
  skalaCfUser: DEFAULT_SKALA_CF.map((item) => ({ ...item })),
  tanyaLamaKeluhan: DEFAULT_TANYA_LAMA_KELUHAN,
  batasLamaKeluhanHari: DEFAULT_BATAS_LAMA_KELUHAN_HARI,
  teksDisclaimer: DEFAULT_TEKS_DISCLAIMER,
  teksTandaBahaya: DEFAULT_TEKS_TANDA_BAHAYA,
  teksPeringatanUmur: DEFAULT_TEKS_PERINGATAN_UMUR,
  teksPeringatanLama: DEFAULT_TEKS_PERINGATAN_LAMA,
};

export interface UseAdminConfigResult {
  readonly loading: boolean;
  readonly saving: boolean;
  readonly publishing: boolean;
  readonly error: string | null;
  readonly form: ConfigFormState;
  readonly kbVersion: number;
  readonly lastPublish: SnapshotOutput | null;
  update<K extends keyof ConfigFormState>(key: K, value: ConfigFormState[K]): void;
  updateSkala(index: number, patch: Partial<SkalaCfItem>): void;
  save(): Promise<void>;
  publish(): Promise<SnapshotOutput>;
}

export function useAdminConfig(): UseAdminConfigResult {
  const { admin } = useAdminAuth();
  const [form, setForm] = useState<ConfigFormState>(DEFAULT_FORM);
  const [kbVersion, setKbVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastPublish, setLastPublish] = useState<SnapshotOutput | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const current = await getAppConfig(getDb());
        if (current) {
          setForm({
            cfPakarMode: current.cfPakarMode,
            batasUmur: current.batasUmur,
            umurWaspada: current.umurWaspada,
            ambangMinimum: current.ambangMinimum,
            ambangSelisih: current.ambangSelisih,
            topN: current.topN,
            skalaCfUser: current.skalaCfUser.map((s) => ({ ...s })),
            tanyaLamaKeluhan: current.tanyaLamaKeluhan,
            batasLamaKeluhanHari: current.batasLamaKeluhanHari,
            teksDisclaimer: current.teksDisclaimer,
            teksTandaBahaya: current.teksTandaBahaya,
            teksPeringatanUmur: current.teksPeringatanUmur,
            teksPeringatanLama: current.teksPeringatanLama,
          });
          setKbVersion(current.kbVersion);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const update = useCallback(<K extends keyof ConfigFormState>(key: K, value: ConfigFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const updateSkala = useCallback((index: number, patch: Partial<SkalaCfItem>) => {
    setForm((prev) => ({
      ...prev,
      skalaCfUser: prev.skalaCfUser.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  }, []);

  const save = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const payload: ConfigApp = {
        ...form,
        skalaCfUser: form.skalaCfUser.map((s) => ({ ...s })),
        kbVersion,
        updatedAt: serverTimestamp(),
        updatedBy: admin?.email ?? null,
      };
      await setAppConfig(getDb(), payload);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
      throw new Error(message);
    } finally {
      setSaving(false);
    }
  }, [admin, form, kbVersion]);

  const publish = useCallback(async (): Promise<SnapshotOutput> => {
    setPublishing(true);
    setError(null);
    try {
      const db = getDb();
      const [penyakit, gejala, redFlag] = await Promise.all([
        listPenyakit(db),
        listGejala(db),
        listRedFlag(db),
      ]);
      const nextVersion = kbVersion + 1;
      const snapshot = buildSnapshot({
        penyakit: penyakit.map((p) => ({
          id: p.id,
          nama: p.nama,
          deskripsi: p.deskripsi,
          saran: p.saran,
          catatanHasil: p.catatanHasil,
          urutan: p.urutan,
          aktif: p.aktif,
          gejala: p.gejala,
          ahpStatus: p.ahpStatus,
        })),
        gejala: gejala.map((g) => ({
          id: g.id,
          kode: g.kode,
          nama: g.nama,
          pertanyaanAwam: g.pertanyaanAwam,
          urutan: g.urutan,
          kelompok: g.kelompok,
          aktif: g.aktif,
        })),
        redFlag: redFlag.map((r) => ({
          id: r.id,
          nama: r.nama,
          pertanyaanAwam: r.pertanyaanAwam,
          kelompok: r.kelompok,
          urutan: r.urutan,
          aktif: r.aktif,
        })),
        config: {
          cfPakarMode: form.cfPakarMode,
          batasUmur: form.batasUmur,
          umurWaspada: form.umurWaspada,
          ambangMinimum: form.ambangMinimum,
          ambangSelisih: form.ambangSelisih,
          topN: form.topN,
          skalaCfUser: form.skalaCfUser.map((s) => ({ ...s })),
          tanyaLamaKeluhan: form.tanyaLamaKeluhan,
          batasLamaKeluhanHari: form.batasLamaKeluhanHari,
          teksDisclaimer: form.teksDisclaimer,
          teksTandaBahaya: form.teksTandaBahaya,
          teksPeringatanUmur: form.teksPeringatanUmur,
          teksPeringatanLama: form.teksPeringatanLama,
        },
        version: nextVersion,
        publishedAt: Date.now(),
      });
      await setCurrentKb(db, {
        version: snapshot.version,
        publishedAt: serverTimestamp(),
        config: {
          ...snapshot.config,
          skalaCfUser: snapshot.config.skalaCfUser.map((s) => ({ ...s })),
        },
        penyakit: snapshot.penyakit.map((p) => ({
          ...p,
          gejala: p.gejala.map((g) => ({ ...g })),
        })),
        gejala: snapshot.gejala.map((g) => ({ ...g })),
        redFlag: snapshot.redFlag.map((r) => ({ ...r })),
        skalaCfUser: snapshot.skalaCfUser.map((s) => ({ ...s })),
      });
      await patchAppConfig(db, { kbVersion: nextVersion, updatedAt: serverTimestamp() });
      setKbVersion(nextVersion);
      setLastPublish(snapshot);
      return snapshot;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
      throw new Error(message);
    } finally {
      setPublishing(false);
    }
  }, [form, kbVersion]);

  return useMemo(
    () => ({
      loading,
      saving,
      publishing,
      error,
      form,
      kbVersion,
      lastPublish,
      update,
      updateSkala,
      save,
      publish,
    }),
    [loading, saving, publishing, error, form, kbVersion, lastPublish, update, updateSkala, save, publish],
  );
}
