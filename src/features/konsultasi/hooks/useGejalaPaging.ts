'use client';

import { useMemo, useState } from 'react';
import type { PublishedGejala } from '@/schemas/kb';

export const GEJALA_PER_PAGE = 5;

export interface GejalaPagingResult {
  readonly page: number;
  readonly pageCount: number;
  readonly pageItems: readonly PublishedGejala[];
  readonly firstIndex: number;
  readonly lastIndex: number;
  readonly totalCount: number;
  readonly isFirst: boolean;
  readonly isLast: boolean;
  readonly progress: number;
  next(): void;
  prev(): void;
}

export function useGejalaPaging(gejala: readonly PublishedGejala[]): GejalaPagingResult {
  const [page, setPage] = useState(0);
  const totalCount = gejala.length;
  const pageCount = Math.max(1, Math.ceil(totalCount / GEJALA_PER_PAGE));
  const clampedPage = Math.min(page, pageCount - 1);
  const firstIndex = clampedPage * GEJALA_PER_PAGE;
  const lastIndex = Math.min(totalCount, firstIndex + GEJALA_PER_PAGE);
  const pageItems = useMemo(
    () => gejala.slice(firstIndex, lastIndex),
    [gejala, firstIndex, lastIndex],
  );
  const isFirst = clampedPage === 0;
  const isLast = clampedPage === pageCount - 1;
  const progress = totalCount === 0 ? 0 : (lastIndex / totalCount) * 100;

  return {
    page: clampedPage,
    pageCount,
    pageItems,
    firstIndex,
    lastIndex,
    totalCount,
    isFirst,
    isLast,
    progress,
    next: () => setPage((p) => Math.min(pageCount - 1, p + 1)),
    prev: () => setPage((p) => Math.max(0, p - 1)),
  };
}
