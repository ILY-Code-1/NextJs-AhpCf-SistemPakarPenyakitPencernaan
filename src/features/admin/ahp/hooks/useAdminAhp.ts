'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { serverTimestamp } from 'firebase/firestore';
import {
  buildMatrix,
  computeCI,
  computeCR,
  computeLambdaMax,
  computeWeights,
  findWorstPair,
  isConsistent,
  pairKey,
  weightsToRecord,
  type AhpWorstPair,
  type Matrix,
} from '@/core';
import { getDb } from '@/lib/firebase/client';
import {
  DEFAULT_PAKAR_ID,
  getAhpPakarDoc,
  setAhpDoc,
  setAhpPakarDoc,
} from '@/repositories/ahp.repo';
import { getPenyakit, patchPenyakit } from '@/repositories/penyakit.repo';
import type { PenyakitWithId } from '@/schemas/penyakit';
import type { AhpStatus } from '@/schemas/shared';

export interface AhpComputed {
  readonly matrix: Matrix;
  readonly weights: readonly number[];
  readonly bobot: Readonly<Record<string, number>>;
  readonly lambdaMax: number;
  readonly ci: number;
  readonly cr: number;
  readonly konsisten: boolean;
  readonly worstPair: AhpWorstPair | null;
}

export interface UseAdminAhpInput {
  readonly penyakitId: string | null;
  readonly pakarNama?: string;
}

export interface UseAdminAhpResult {
  readonly loading: boolean;
  readonly saving: boolean;
  readonly error: string | null;
  readonly penyakit: PenyakitWithId | null;
  readonly gejalaIds: readonly string[];
  readonly pairs: Readonly<Record<string, number>>;
  readonly computed: AhpComputed | null;
  readonly ahpStatus: AhpStatus;
  setPair(idI: string, idJ: string, value: number): void;
  reset(): void;
  saveDraft(): Promise<void>;
  savePublish(): Promise<void>;
}

const DEFAULT_PAIR_VALUE = 1;

function buildInitialPairs(gejalaIds: readonly string[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (let i = 0; i < gejalaIds.length; i++) {
    for (let j = i + 1; j < gejalaIds.length; j++) {
      out[pairKey(gejalaIds[i]!, gejalaIds[j]!)] = DEFAULT_PAIR_VALUE;
    }
  }
  return out;
}

function tryCompute(gejalaIds: readonly string[], pairs: Record<string, number>): AhpComputed | null {
  if (gejalaIds.length < 2) return null;
  try {
    const matrix = buildMatrix({ gejalaIds, pairs });
    const weights = computeWeights(matrix);
    const bobot = weightsToRecord(gejalaIds, weights);
    const lambdaMax = computeLambdaMax(matrix, weights);
    const ci = computeCI(lambdaMax, matrix.length);
    const cr = computeCR(ci, matrix.length);
    const worstPair = findWorstPair(matrix, weights, gejalaIds);
    return { matrix, weights, bobot, lambdaMax, ci, cr, konsisten: isConsistent(cr), worstPair };
  } catch {
    return null;
  }
}

export function useAdminAhp({ penyakitId, pakarNama = 'Dokter Utama' }: UseAdminAhpInput): UseAdminAhpResult {
  const [penyakit, setPenyakit] = useState<PenyakitWithId | null>(null);
  const [gejalaIds, setGejalaIds] = useState<readonly string[]>([]);
  const [pairs, setPairs] = useState<Record<string, number>>({});
  const [ahpStatus, setAhpStatus] = useState<AhpStatus>('belum_diisi');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!penyakitId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPenyakit(null);
      setGejalaIds([]);
      setPairs({});
      setAhpStatus('belum_diisi');
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const db = getDb();
        const p = await getPenyakit(db, penyakitId);
        if (!p) throw new Error('Penyakit tidak ditemukan');
        const ids = p.gejala.map((g) => g.gejalaId);
        const initial = buildInitialPairs(ids);
        const pakarDoc = await getAhpPakarDoc(db, penyakitId);
        const nextPairs = pakarDoc?.pairs ? { ...initial, ...pakarDoc.pairs } : initial;
        if (cancelled) return;
        setPenyakit(p);
        setGejalaIds(ids);
        setPairs(nextPairs);
        setAhpStatus(p.ahpStatus);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [penyakitId]);

  const computed = useMemo(() => tryCompute(gejalaIds, pairs), [gejalaIds, pairs]);

  const setPair = useCallback((idI: string, idJ: string, value: number) => {
    setPairs((prev) => ({ ...prev, [pairKey(idI, idJ)]: value }));
  }, []);

  const reset = useCallback(() => {
    setPairs(buildInitialPairs(gejalaIds));
  }, [gejalaIds]);

  const saveDraft = useCallback(async () => {
    if (!penyakitId) return;
    setSaving(true);
    setError(null);
    try {
      await setAhpPakarDoc(getDb(), penyakitId, {
        pakarNama,
        pairs,
        draft: true,
        cr: computed?.cr ?? 0,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      throw err;
    } finally {
      setSaving(false);
    }
  }, [computed, pairs, pakarNama, penyakitId]);

  const savePublish = useCallback(async () => {
    if (!penyakitId || !penyakit || !computed) return;
    if (!computed.konsisten) {
      throw new Error('Tidak dapat dipublikasikan: CR > 0,1. Revisi pasangan yang ditandai.');
    }
    setSaving(true);
    setError(null);
    try {
      const db = getDb();
      await setAhpPakarDoc(db, penyakitId, {
        pakarNama,
        pairs,
        draft: false,
        cr: computed.cr,
        updatedAt: serverTimestamp(),
      });
      await setAhpDoc(db, penyakitId, {
        n: gejalaIds.length,
        gejalaIds: [...gejalaIds],
        lambdaMax: computed.lambdaMax,
        ci: computed.ci,
        cr: computed.cr,
        konsisten: true,
        bobot: computed.bobot,
        updatedAt: serverTimestamp(),
      });
      await patchPenyakit(db, penyakitId, {
        gejala: gejalaIds.map((id) => ({
          gejalaId: id,
          bobotAhp: computed.bobot[id] ?? 0,
        })),
        ahpStatus: 'konsisten',
      });
      setAhpStatus('konsisten');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      throw err;
    } finally {
      setSaving(false);
    }
  }, [computed, gejalaIds, pairs, pakarNama, penyakit, penyakitId]);

  return {
    loading,
    saving,
    error,
    penyakit,
    gejalaIds,
    pairs,
    computed,
    ahpStatus,
    setPair,
    reset,
    saveDraft,
    savePublish,
  };
}

export { DEFAULT_PAKAR_ID };
