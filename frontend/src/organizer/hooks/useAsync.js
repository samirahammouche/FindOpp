import { useCallback, useEffect, useState } from "react";

/**
 * Loads data when the page opens (and when `deps` change).
 * Returns {data, error, loading, reload}.
 * While it reloads, the previous data stays visible (`loading` is true). If `deps` changed, the previous
 * error is hidden, so a page never shows the answer of another address.
 */
export function useAsync(load, deps) {
  const key = JSON.stringify(deps);
  const [state, setState] = useState({ key, data: null, error: null, loading: true });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, key, loading: true, error: null }));
    load()
      .then((data) => !cancelled && setState({ key, data, error: null, loading: false }))
      .catch((error) => !cancelled && setState({ key, data: null, error, loading: false }));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const stale = state.key !== key;     // the address changed, the effect has not started yet
  return { data: state.data, error: stale ? null : state.error, loading: state.loading || stale, reload };
}
