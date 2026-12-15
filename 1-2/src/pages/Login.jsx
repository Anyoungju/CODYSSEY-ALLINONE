import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { isConfigured, supabase, friendlyError } from '../lib/supabase';
import { SetupNotice } from '../components/Access';
import { Button, Field, LoadingState, PageHeading } from '../components/UI';

export default function Login() {
  const { session, loading } = useSession();
  const location = useLocation();
  const [mode, setMode] = useState('login');
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  if (!isConfigured) return <SetupNotice/>;
  if (loading) return <LoadingState message="로그인 상태를 확인하고 있어요."/>;
  if (session) return <Navigate to={location.state?.from?.startsWith('/ideas') ? location.state.from : '/ideas'} replace/>;
  const change = (event) => { setValues((value) => ({ ...value, [event.target.name]: event.target.value })); setErrors({}); setMessage(''); };
  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    const validation = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) validation.email = '이메일 주소를 확인해 주세요.';
    if (values.password.length < 8) validation.password = '비밀번호는 8자 이상 입력해 주세요.';
    setErrors(validation);
    if (Object.keys(validation).length) return;
    setBusy(true); setMessage('');
    try {
      const { error } = mode === 'login' ? await supabase.auth.signInWithPassword(values)
        : await supabase.auth.signUp({ ...values, options: { emailRedirectTo: `${window.location.origin}${import.meta.env.BASE_URL}` } });
      if (error) throw error;
      if (mode === 'signup') setMessage('가입 요청을 보냈어요. 이메일 인증 안내를 확인해 주세요.');
    } catch (error) { setErrors({ submit: friendlyError(error) }); }
    finally { setBusy(false); }
  };
  return <section className="auth-wrap"><PageHeading eyebrow="나만의 기록을 안전하게" title={mode === 'login' ? '반가워요, 다시 왔네요.' : '나만의 노트를 만들어요.'}>로그인한 사람에게만 자신의 기록이 보여요.</PageHeading><form onSubmit={submit} noValidate><Field label="이메일" name="email" type="email" autoComplete="email" value={values.email} onChange={change} error={errors.email} disabled={busy} required/><Field label="비밀번호" name="password" type="password" minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={values.password} onChange={change} error={errors.password} disabled={busy} required/>{errors.submit && <p className="form-error" role="alert">{errors.submit}</p>}{message && <p className="success-note" role="status">{message}</p>}<Button type="submit" busy={busy} disabled={busy}>{mode === 'login' ? '로그인' : '가입하기'}</Button><Button variant="quiet" type="button" disabled={busy} onClick={() => { setMode((value) => value === 'login' ? 'signup' : 'login'); setErrors({}); setMessage(''); }}>{mode === 'login' ? '처음이라면, 가입하기' : '이미 계정이 있어요'}</Button></form></section>;
}
