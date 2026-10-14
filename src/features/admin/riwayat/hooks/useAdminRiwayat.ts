'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DocumentSnapshot } from 'firebase/firestore';
import { getDb } from '@/lib/firebase/client';
import { listKonsultasi } from '@/repositories/konsultasi.repo';
import type { KonsultasiWithId } from '@/schemas/konsultasi';
import type { JenisKelamin } from '@/schemas/shared';

export interface RiwayatFilters {
  readonly jenisKelamin: JenisKelamin | null;
  readonly adaRedFlag: boolean | null;
  readonly penyakitTeratasId: string | null;
}

export const EMPTY_FILTERS: RiwayatFilters = {
  jenisKelamin: null,
  adaRedFlag: null,
  penyakitTeratasId: null,
};

export interface UseAdminRiwayatResult {
  readonly items: readonly KonsultasiWithId[];
  readonly loading: boolean;
  readonly loadingMore: boolean;
  readonly error: string | null;
  readonly filters: RiwayatFilters;
  readonly hasMore: boolean;
  readonly page: number;
  setFilters(next: RiwayatFilters): void;
  resetFilters(): void;
  reload(): Promise<void>;
  loadMore(): Promise<void>;
}

const PAGE_SIZE = 20;

export function useAdminRiwayat(): UseAdminRiwayatResult {
  const [items, setItems] = useState<KonsultasiWithId[]>([]);
  const [filters, setFiltersState] = useState<RiwayatFilters>(EMPTY_FILTERS);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cursor, setCursor] = useState<DocumentSnapshot | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(0);
  const activeFilterRef = useRef<RiwayatFilters>(EMPTY_FILTERS);

  const fetchPage = useCallback(
    async (resetCursor: boolean, currentFilters: RiwayatFilters) => {
      try {
        const result = await listKonsultasi(getDb(), {
          pageSize: PAGE_SIZE,
          cursor: resetCursor ? null : cursor,
          jenisKelamin: currentFilters.jenisKelamin ?? undefined,
          adaRedFlag: currentFilters.adaRedFlag ?? undefined,
          penyakitTeratasId: currentFilters.penyakitTeratasId ?? undefined,
        });
        if (resetCursor) {
          setItems([...result.items]);
          setPage(result.items.length > 0 ? 1 : 0);
        } else {
          setItems((prev) => [...prev, ...result.items]);
          setPage((prev) => prev + 1);
        }
        setCursor(result.nextCursor);
        setHasMore(result.nextCursor !== null);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    },
    [cursor],
  );

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    activeFilterRef.current = filters;
    await fetchPage(true, filters);
    setLoading(false);
  }, [fetchPage, filters]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  const loadMore = useCallback(async () => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    await fetchPage(false, activeFilterRef.current);
    setLoadingMore(false);
  }, [fetchPage, hasMore, loadingMore]);

  const setFilters = useCallback((next: RiwayatFilters) => {
    setFiltersState(next);
  }, []);

  const resetFilters = useCallback(() => {
    setFiltersState(EMPTY_FILTERS);
  }, []);

  return useMemo(
    () => ({
      items,
      loading,
      loadingMore,
      error,
      filters,
      hasMore,
      page,
      setFilters,
      resetFilters,
      reload,
      loadMore,
    }),
    [items, loading, loadingMore, error, filters, hasMore, page, setFilters, resetFilters, reload, loadMore],
  );
}
