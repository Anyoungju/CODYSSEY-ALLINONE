import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useSession } from '../hooks/useSession';

export default function Layout() {
  const { session } = useSession();
  const location = useLocation();
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('youngju-note-theme') || 'light'; } catch { return 'light'; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('youngju-note-theme', theme); } catch { /* Optional preference storage. */ }
  }, [theme]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [location.pathname]);
  return <><a className="skip" href="#main">본문 바로가기</a><header className="header"><div className="container nav"><Link className="brand" to="/">영주 노트<span>오늘 떠오른 이야기</span></Link><nav aria-label="주 메뉴"><NavLink to="/" end>홈</NavLink><NavLink to="/ideas">내 기록</NavLink><NavLink to="/ideas/new">새 기록</NavLink><NavLink to="/settings">설정</NavLink></nav><div className="nav-tools"><button className="theme-button" type="button" onClick={() => setTheme((value) => value === 'dark' ? 'light' : 'dark')} aria-label="테마 변경" aria-pressed={theme === 'dark'}>◐</button>{!session && <Link className="login-link" to="/login">로그인</Link>}</div></div></header><main className="container main" id="main"><div key={location.pathname} className="route-enter"><Outlet/></div></main><footer className="container footer"><span>오늘도 영주 · 내 이야기를 모으는 작은 공간</span><a href="https://blog.naver.com/a0119408" target="_blank" rel="noreferrer">블로그 ↗</a></footer></>;
}
