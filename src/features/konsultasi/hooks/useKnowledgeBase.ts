'use client';

import { useEffect, useState } from 'react';
import { getDb } from '@/lib/firebase/client';
import { getCurrentKb } from '@/repositories/kb.repo';
import type { Kb } from '@/schemas/kb';

export type KnowledgeBaseStatus = 'loading' | 'ready' | 'empty' | 'error';

export interface KnowledgeBaseResult {
  readonly status: KnowledgeBaseStatus;
  readonly kb: Kb | null;
  readonly error: string | null;
}

const INITIAL: KnowledgeBaseResult = { status: 'loading', kb: null, error: null };

export function useKnowledgeBase(): KnowledgeBaseResult {
  const [result, setResult] = useState<KnowledgeBaseResult>(INITIAL);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const db = getDb();
        const kb = await getCurrentKb(db);
        if (cancelled) return;
        setResult(kb ? { status: 'ready', kb, error: null } : { status: 'empty', kb: null, error: null });
      } catch (error) {
        if (cancelled) return;
        const message = error instanceof Error ? error.message : String(error);
        setResult({ status: 'error', kb: null, error: message });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return result;
}
