import { useCallback, useEffect, useRef, useState } from 'react';
import { useStore } from './store';

/** Loads data, keeps the last answer while reloading, and reloads when the language changes. */
export function useLoad<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const { lang } = useStore();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const seq = useRef(0);
  const run = useCallback(() => {
    const my = ++seq.current;
    setLoading(true);
    setError('');
    fn().then((d) => { if (my === seq.current) setData(d); })
      .catch((e: Error) => { if (my === seq.current) setError(e.message || 'Could not load.'); })
      .finally(() => { if (my === seq.current) setLoading(false); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, ...deps]);
  useEffect(() => { run(); }, [run]);
  return { data, error, loading, reload: run };
}
