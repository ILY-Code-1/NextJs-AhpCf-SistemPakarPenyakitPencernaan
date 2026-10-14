'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { evaluate, type EvaluateResult } from '@/core/cf/evaluate';
import { getDb } from '@/lib/firebase/client';
import { createKonsultasi } from '@/repositories/konsultasi.repo';
import type { Kb } from '@/schemas/kb';
import { useKnowledgeBase } from './useKnowledgeBase';
import { useKonsultasi } from '@/features/konsultasi/state/KonsultasiProvider';
import type { KonsultasiState } from '@/features/konsultasi/state/types';

export type ResultPhase =
  | 'hydrating'
  | 'loadingKb'
  | 'kbMissing'
  | 'kbError'
  | 'computing'
  | 'saving'
  | 'ready'
  | 'saveError';

export interface UseKonsultasiResult {
  readonly phase: ResultPhase;
  readonly kb: Kb | null;
  readonly state: KonsultasiState;
  readonly result: EvaluateResult | null;
  readonly waktu: Date | null;
  readonly docId: string | null;
  readonly error: string | null;
}

export function useKonsultasiResult(): UseKonsultasiResult {
  const { state, hydrated } = useKonsultasi();
  const kb = useKnowledgeBase();
  const [docId, setDocId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const didSave = useRef(false);

  const waktu = useMemo(() => (hydrated ? new Date() : null), [hydrated]);

  const result = useMemo<EvaluateResult | null>(() => {
    if (!hydrated || kb.status !== 'ready' || !kb.kb) return null;
    const penyakit = kb.kb.penyakit.map((p) => ({
      penyakitId: p.id,
      penyakitNama: p.nama,
      bobotAhp: Object.fromEntries(p.gejala.map((g) => [g.gejalaId, g.bobotAhp])),
    }));
    return evaluate({
      penyakit,
      jawabanGejala: state.jawabanGejala,
      mode: kb.kb.config.cfPakarMode,
      ambangMinimum: kb.kb.config.ambangMinimum,
      ambangSelisih: kb.kb.config.ambangSelisih,
      topN: kb.kb.config.topN,
    });
  }, [hydrated, kb.status, kb.kb, state.jawabanGejala]);

  useEffect(() => {
    if (didSave.current) return;
    if (!hydrated || kb.status !== 'ready' || !kb.kb || !result) return;
    if (state.umur === null || !state.jenisKelamin) return;
    didSave.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSaving(true);
    (async () => {
      try {
        const db = getDb();
        const id = await createKonsultasi(db, {
          umur: state.umur as number,
          jenisKelamin: state.jenisKelamin!,
          lamaKeluhanHari: null,
          kbVersion: kb.kb!.version,
          cfMode: kb.kb!.config.cfPakarMode,
          jawabanGejala: Object.fromEntries(
            Object.entries(state.jawabanGejala).filter(([, v]) => v > 0),
          ),
          redFlagYa: [...state.redFlagYa],
          adaRedFlag: state.redFlagYa.length > 0,
          hasil: result.hasil.map((h) => ({
            penyakitId: h.penyakitId,
            penyakitNama: h.penyakitNama,
            persen: h.persen,
          })),
          status: result.status,
          diagnosisDokter: null,
        });
        setDocId(id);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        setSaveError(msg);
      } finally {
        setSaving(false);
      }
    })();
  }, [hydrated, kb.status, kb.kb, result, state.umur, state.jenisKelamin, state.redFlagYa, state.jawabanGejala]);

  let phase: ResultPhase = 'ready';
  if (!hydrated) phase = 'hydrating';
  else if (kb.status === 'loading') phase = 'loadingKb';
  else if (kb.status === 'error') phase = 'kbError';
  else if (kb.status === 'empty' || !kb.kb || kb.kb.penyakit.length === 0) phase = 'kbMissing';
  else if (!result) phase = 'computing';
  else if (saving) phase = 'saving';
  else if (saveError) phase = 'saveError';

  return {
    phase,
    kb: kb.kb,
    state,
    result,
    waktu,
    docId,
    error: kb.error ?? saveError,
  };
}
