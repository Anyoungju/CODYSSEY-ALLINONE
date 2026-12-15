import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [error, setError] = useState('');
  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    supabase.auth.getSession().then(({ data, error: authError }) => {
      if (active) { setSession(data.session); setError(authError?.message || ''); setLoading(false); }
    }).catch(() => { if (active) { setError('로그인 상태를 확인하지 못했어요.'); setLoading(false); } });
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) { setSession(nextSession); setError(''); setLoading(false); }
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);
  return <SessionContext.Provider value={{ session, loading, error }}>{children}</SessionContext.Provider>;
}
export const useSession = () => useContext(SessionContext);
