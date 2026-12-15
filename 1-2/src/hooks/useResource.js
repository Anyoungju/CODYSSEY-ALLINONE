import { useCallback, useEffect, useState } from 'react';
import { friendlyError } from '../lib/supabase';

export function useResource(loader, resourceKey) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState({ key: resourceKey, data: null, status: 'loading', error: '' });
  const retry = useCallback(() => setRevision((value) => value + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setResult({ key: resourceKey, data: null, status: 'loading', error: '' });
    loader(controller.signal).then((data) => {
      if (active) setResult({ key: resourceKey, data, status: 'success', error: '' });
    }).catch((error) => {
      if (active && !controller.signal.aborted) setResult({ key: resourceKey, data: null, status: 'error', error: friendlyError(error) });
    });
    return () => { active = false; controller.abort(); };
  }, [loader, resourceKey, revision]);
  return { ...(result.key === resourceKey ? result : { data: null, status: 'loading', error: '' }), retry };
}
