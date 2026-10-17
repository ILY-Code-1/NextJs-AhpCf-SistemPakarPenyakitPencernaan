'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { JenisKelamin } from '@/schemas/shared';
import {
  INITIAL_KONSULTASI_STATE,
  KONSULTASI_STORAGE_KEY,
  type KonsultasiState,
} from './types';

export interface KonsultasiContextValue {
  readonly state: KonsultasiState;
  readonly hydrated: boolean;
  setUmur(umur: number | null): void;
  setJenisKelamin(jk: JenisKelamin | null): void;
  setLamaKeluhanHari(hari: number | null): void;
  setRedFlagYa(ids: readonly string[]): void;
  toggleRedFlag(id: string, value: boolean): void;
  setJawaban(gejalaId: string, nilai: number): void;
  reset(): void;
}

const Context = createContext<KonsultasiContextValue | null>(null);

function readFromStorage(): KonsultasiState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(KONSULTASI_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<KonsultasiState>;
    return {
      umur: typeof parsed.umur === 'number' ? parsed.umur : null,
      jenisKelamin:
        parsed.jenisKelamin === 'L' || parsed.jenisKelamin === 'P' || parsed.jenisKelamin === 'T'
          ? parsed.jenisKelamin
          : null,
      lamaKeluhanHari:
        typeof parsed.lamaKeluhanHari === 'number' &&
        Number.isFinite(parsed.lamaKeluhanHari) &&
        parsed.lamaKeluhanHari >= 0
          ? Math.floor(parsed.lamaKeluhanHari)
          : null,
      redFlagYa: Array.isArray(parsed.redFlagYa)
        ? parsed.redFlagYa.filter((x): x is string => typeof x === 'string')
        : [],
      jawabanGejala:
        parsed.jawabanGejala && typeof parsed.jawabanGejala === 'object'
          ? Object.fromEntries(
              Object.entries(parsed.jawabanGejala).filter(
                ([, v]) => typeof v === 'number' && v >= 0 && v <= 1,
              ) as [string, number][],
            )
          : {},
    };
  } catch (error) {
    console.warn('[konsultasi] gagal membaca sessionStorage', error);
    return null;
  }
}

function writeToStorage(state: KonsultasiState): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(KONSULTASI_STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('[konsultasi] gagal menulis sessionStorage', error);
  }
}

function clearStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(KONSULTASI_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function KonsultasiProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<KonsultasiState>(INITIAL_KONSULTASI_STATE);
  const [hydrated, setHydrated] = useState(false);
  const didHydrate = useRef(false);

  useEffect(() => {
    if (didHydrate.current) return;
    didHydrate.current = true;
    const stored = readFromStorage();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (stored) setState(stored);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeToStorage(state);
  }, [state, hydrated]);

  const setUmur = useCallback((umur: number | null) => {
    setState((prev) => ({ ...prev, umur }));
  }, []);

  const setJenisKelamin = useCallback((jk: JenisKelamin | null) => {
    setState((prev) => ({ ...prev, jenisKelamin: jk }));
  }, []);

  const setLamaKeluhanHari = useCallback((hari: number | null) => {
    setState((prev) => ({ ...prev, lamaKeluhanHari: hari }));
  }, []);

  const setRedFlagYa = useCallback((ids: readonly string[]) => {
    setState((prev) => ({ ...prev, redFlagYa: [...ids] }));
  }, []);

  const toggleRedFlag = useCallback((id: string, value: boolean) => {
    setState((prev) => {
      const has = prev.redFlagYa.includes(id);
      if (value && !has) return { ...prev, redFlagYa: [...prev.redFlagYa, id] };
      if (!value && has) return { ...prev, redFlagYa: prev.redFlagYa.filter((x) => x !== id) };
      return prev;
    });
  }, []);

  const setJawaban = useCallback((gejalaId: string, nilai: number) => {
    setState((prev) => {
      if (nilai <= 0) {
        if (!(gejalaId in prev.jawabanGejala)) return prev;
        const next = { ...prev.jawabanGejala };
        delete next[gejalaId];
        return { ...prev, jawabanGejala: next };
      }
      return { ...prev, jawabanGejala: { ...prev.jawabanGejala, [gejalaId]: nilai } };
    });
  }, []);

  const reset = useCallback(() => {
    clearStorage();
    setState(INITIAL_KONSULTASI_STATE);
  }, []);

  const value = useMemo<KonsultasiContextValue>(
    () => ({
      state,
      hydrated,
      setUmur,
      setJenisKelamin,
      setLamaKeluhanHari,
      setRedFlagYa,
      toggleRedFlag,
      setJawaban,
      reset,
    }),
    [
      state,
      hydrated,
      setUmur,
      setJenisKelamin,
      setLamaKeluhanHari,
      setRedFlagYa,
      toggleRedFlag,
      setJawaban,
      reset,
    ],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useKonsultasi(): KonsultasiContextValue {
  const ctx = useContext(Context);
  if (!ctx) {
    throw new Error('useKonsultasi harus dipakai di dalam KonsultasiProvider');
  }
  return ctx;
}
