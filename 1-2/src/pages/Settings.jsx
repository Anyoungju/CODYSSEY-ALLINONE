import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { isConfigured, supabase, friendlyError } from '../lib/supabase';
import { Button, PageHeading } from '../components/UI';

export default function Settings() {
  const { session } = useSession();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const logout = async () => {
    setBusy(true);
    try { const { error: failure } = await supabase.auth.signOut(); if (failure) throw failure; navigate('/'); }
    catch (failure) { setError(friendlyError(failure)); }
    finally { setBusy(false); }
  };
  return <><PageHeading eyebrow="내 노트의 설정" title="연결과 계정"/><section className="settings-panel"><h2>원격 저장소</h2><p>{isConfigured ? 'Supabase 연결 정보가 등록되어 있어요.' : '아직 Supabase 연결 전이에요. 원격 저장은 연결 후 사용할 수 있어요.'}</p><p className="muted">기록은 로그인한 계정 소유로 원격 데이터베이스에 저장됩니다.</p><h2>내 계정</h2>{session ? <><p>{session.user.email}</p><Button variant="secondary" onClick={logout} disabled={busy} busy={busy}>로그아웃</Button></> : <Link className="button secondary" to="/login">로그인하기</Link>}{error && <p role="alert">{error}</p>}</section></>;
}
