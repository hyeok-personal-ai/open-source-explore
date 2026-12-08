import { useEffect, useState } from 'react';
import { fetchTrendingSnapshot, type TrendingSnapshot } from './trendingSnapshot';

export type TrendingState =
  { kind: 'loading' } | { kind: 'error' } | { kind: 'snapshot'; snapshot: TrendingSnapshot };

export function useTrendingSnapshot() {
  const [state, setState] = useState<TrendingState>({ kind: 'loading' });
  const [request, setRequest] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void fetchTrendingSnapshot(controller.signal).then(
      (snapshot) => {
        if (!controller.signal.aborted) setState({ kind: 'snapshot', snapshot });
      },
      () => {
        if (!controller.signal.aborted) setState({ kind: 'error' });
      },
    );
    return () => controller.abort();
  }, [request]);

  function retry() {
    setState({ kind: 'loading' });
    setRequest((previous) => previous + 1);
  }

  return { state, retry };
}
