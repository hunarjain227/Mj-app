import { useCallback, useEffect, useState } from 'react';
import { onSnapshot, type Query } from '@react-native-firebase/firestore';

interface State<T> { data: T[]; loading: boolean; error: boolean }

/** Live Firestore query. Pass a factory so the query is only built when deps change. */
export function useCollection<T extends { id: string }>(factory: () => Query | null, deps: unknown[]) {
  const [state, setState] = useState<State<T>>({ data: [], loading: true, error: false });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const q = factory();
    if (!q) {
      setState({ data: [], loading: false, error: false });
      return;
    }
    setState((s) => ({ ...s, loading: true, error: false }));
    return onSnapshot(
      q,
      (snap) => setState({ data: snap.docs.map((d) => ({ ...(d.data() as object), id: d.id }) as T), loading: false, error: false }),
      (err) => { console.warn('query failed', err); setState({ data: [], loading: false, error: true }); },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);

  const retry = useCallback(() => setNonce((n) => n + 1), []);
  return { ...state, retry };
}
