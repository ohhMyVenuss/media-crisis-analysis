import { useCallback, useEffect, useRef, useState } from 'react';

export type SyncStatus = 'live' | 'reconnecting';

export interface UseResilientPollingOptions<T> {
  cacheKey: string;
  fetcher: (signal: AbortSignal) => Promise<T>;
  intervalMs?: number;
  cacheTtlMs?: number;
  timeoutMs?: number;
  enabled?: boolean;
  getSignature?: (data: T) => string;
  initialFallbackData?: T;
}

export interface UseResilientPollingResult<T> {
  data: T | null;
  setData: React.Dispatch<React.SetStateAction<T | null>>;
  syncStatus: SyncStatus;
  isInitialLoading: boolean;
  isInitialError: boolean;
  isRefreshing: boolean;
  lastUpdatedAt: Date | null;
  consecutiveFailures: number;
  error: Error | null;
  manualRefresh: () => void;
}

interface CachedSnapshot<T> {
  data: T;
  savedAt: number;
}

function readSessionCache<T>(cacheKey: string, ttlMs: number): CachedSnapshot<T> | null {
  try {
    const raw = sessionStorage.getItem(cacheKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedSnapshot<T>;
    if (!parsed || parsed.data === undefined || typeof parsed.savedAt !== 'number') {
      return null;
    }
    if (Date.now() - parsed.savedAt > ttlMs) {
      sessionStorage.removeItem(cacheKey);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeSessionCache<T>(cacheKey: string, data: T): void {
  try {
    const payload: CachedSnapshot<T> = { data, savedAt: Date.now() };
    sessionStorage.setItem(cacheKey, JSON.stringify(payload));
  } catch {
    // Ignore sessionStorage quota/access errors
  }
}

function getBackoffDelayMs(consecutiveFailures: number): number {
  if (consecutiveFailures <= 1) return 3000;
  const exponent = Math.max(0, consecutiveFailures - 2);
  return Math.min(30000, 5000 * Math.pow(2, exponent));
}

export function useResilientPolling<T>({
  cacheKey,
  fetcher,
  intervalMs = 30000,
  cacheTtlMs = 30 * 60 * 1000,
  timeoutMs = 13000,
  enabled = true,
  getSignature,
  initialFallbackData,
}: UseResilientPollingOptions<T>): UseResilientPollingResult<T> {
  const initialCache = readSessionCache<T>(cacheKey, cacheTtlMs);
  const allowMock = import.meta.env.VITE_ENABLE_MOCK === 'true';

  const [data, setData] = useState<T | null>(() => {
    if (initialCache) return initialCache.data;
    if (allowMock && initialFallbackData !== undefined) return initialFallbackData;
    return null;
  });
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('live');
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(() => !initialCache && enabled);
  const [isInitialError, setIsInitialError] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date | null>(() =>
    initialCache ? new Date(initialCache.savedAt) : null
  );
  const [consecutiveFailures, setConsecutiveFailures] = useState<number>(0);
  const [error, setError] = useState<Error | null>(null);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const getSignatureRef = useRef(getSignature);
  getSignatureRef.current = getSignature;

  const isFetchingRef = useRef(false);
  const hasLoadedRealDataRef = useRef(Boolean(initialCache));
  const consecutiveFailuresRef = useRef(0);
  const lastSignatureRef = useRef<string | null>(
    initialCache && getSignature ? getSignature(initialCache.data) : null
  );
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  const clearScheduledTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Re-hydrate when cacheKey changes (e.g. user switches PR account)
  useEffect(() => {
    const cached = readSessionCache<T>(cacheKey, cacheTtlMs);
    if (cached) {
      hasLoadedRealDataRef.current = true;
      lastSignatureRef.current = getSignatureRef.current ? getSignatureRef.current(cached.data) : null;
      setData(cached.data);
      setLastUpdatedAt(new Date(cached.savedAt));
      setIsInitialLoading(false);
      setIsInitialError(false);
    } else {
      hasLoadedRealDataRef.current = false;
      lastSignatureRef.current = null;
      setData(allowMock && initialFallbackData !== undefined ? initialFallbackData : null);
      setIsInitialLoading(enabled);
      setIsInitialError(false);
    }
    consecutiveFailuresRef.current = 0;
    setConsecutiveFailures(0);
    setSyncStatus('live');
    setError(null);
  }, [cacheKey, cacheTtlMs, enabled, allowMock]);

  const executePoll = useCallback(
    async (isManual = false) => {
      if (!mountedRef.current || !enabled) return;
      if (isFetchingRef.current) return;
      if (!isManual && typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }

      clearScheduledTimer();
      isFetchingRef.current = true;
      if (isManual) setIsRefreshing(true);

      const controller = new AbortController();
      abortRef.current = controller;
      let timedOut = false;
      const timeoutId = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, timeoutMs);

      let nextDelay = intervalMs;

      try {
        const freshData = await fetcherRef.current(controller.signal);
        if (!mountedRef.current) return;

        const nextSig = getSignatureRef.current ? getSignatureRef.current(freshData) : null;
        const shouldUpdateState =
          nextSig === null || nextSig !== lastSignatureRef.current || !hasLoadedRealDataRef.current;

        if (shouldUpdateState) {
          lastSignatureRef.current = nextSig;
          setData(freshData);
        }

        hasLoadedRealDataRef.current = true;
        consecutiveFailuresRef.current = 0;
        setConsecutiveFailures(0);
        setSyncStatus('live');
        setIsInitialLoading(false);
        setIsInitialError(false);
        setError(null);
        setLastUpdatedAt(new Date());
        writeSessionCache(cacheKey, freshData);
        nextDelay = intervalMs;
      } catch (err) {
        if (!mountedRef.current) return;
        const errObj = err instanceof Error ? err : new Error(String(err));
        const abortedByCleanup = errObj.name === 'AbortError' && !timedOut && controller.signal.aborted;
        if (abortedByCleanup) return;

        const nextFailures = consecutiveFailuresRef.current + 1;
        consecutiveFailuresRef.current = nextFailures;
        setConsecutiveFailures(nextFailures);
        setError(errObj);

        if (hasLoadedRealDataRef.current) {
          // Never overwrite real data with mock or clear screen.
          // 1st failure stays silent on UI; >= 2nd failure shows gentle reconnecting badge.
          if (nextFailures >= 2) {
            setSyncStatus('reconnecting');
          }
        } else {
          setIsInitialLoading(false);
          if (allowMock && initialFallbackData !== undefined) {
            setData(initialFallbackData);
          } else {
            setIsInitialError(true);
            if (nextFailures >= 2) {
              setSyncStatus('reconnecting');
            }
          }
        }

        nextDelay = getBackoffDelayMs(nextFailures);
      } finally {
        clearTimeout(timeoutId);
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
        isFetchingRef.current = false;
        if (mountedRef.current) {
          setIsRefreshing(false);
          if (enabled && (typeof document === 'undefined' || document.visibilityState !== 'hidden')) {
            timerRef.current = setTimeout(() => {
              executePoll(false);
            }, nextDelay);
          }
        }
      }
    },
    [cacheKey, enabled, intervalMs, timeoutMs, clearScheduledTimer, allowMock, initialFallbackData]
  );

  useEffect(() => {
    mountedRef.current = true;
    if (!enabled) {
      clearScheduledTimer();
      return undefined;
    }

    executePoll(false);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        clearScheduledTimer();
      } else if (document.visibilityState === 'visible') {
        executePoll(false);
      }
    };

    const handleOnline = () => {
      executePoll(false);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('online', handleOnline);

    return () => {
      mountedRef.current = false;
      clearScheduledTimer();
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('online', handleOnline);
    };
  }, [enabled, cacheKey, executePoll, clearScheduledTimer]);

  const manualRefresh = useCallback(() => {
    executePoll(true);
  }, [executePoll]);

  return {
    data,
    setData,
    syncStatus,
    isInitialLoading,
    isInitialError,
    isRefreshing,
    lastUpdatedAt,
    consecutiveFailures,
    error,
    manualRefresh,
  };
}
