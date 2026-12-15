import { Link, Navigate, useLocation } from 'react-router-dom';
import { isConfigured } from '../lib/supabase';
import { useSession } from '../hooks/useSession';
import { ErrorState, LoadingState } from './UI';

export function SetupNotice() {
  return <section className="state-panel setup"><p className="eyebrow">첫 연결 준비 중</p><h2>기록을 저장할 공간을 연결하고 있어요.</h2><p>Supabase 연결을 마치면 내 아이디어를 저장하고 다시 꺼내볼 수 있어요.</p><p className="muted">현재는 원격 저장 기능이 활성화되지 않았습니다.</p><Link className="button secondary" to="/settings">연결 상태 확인</Link></section>;
}
export default function Access({ children }) {
  const { session, loading, error } = useSession();
  const location = useLocation();
  if (!isConfigured) return <SetupNotice/>;
  if (loading) return <LoadingState message="로그인 상태를 확인하고 있어요."/>;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()}/>;
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }}/>;
  return children;
}
