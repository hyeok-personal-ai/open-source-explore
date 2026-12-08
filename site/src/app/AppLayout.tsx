import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { useEffect } from 'react';
import mascot from '../shared/ui/explorer-mark.svg';
import { ExternalLink } from '../shared/ui';
import { useTheme } from '../shared/theme/useTheme';

const navigation = [
  { to: '/', label: '홈' },
  { to: '/trending', label: '트렌딩' },
  { to: '/spotlight', label: '기술 슬롯' },
  { to: '/contributions', label: '기여하기' },
  { to: '/study', label: '코드 읽기' },
];

export function AppLayout() {
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
        본문으로 건너뛰기
      </a>
      <header className="site-header">
        <div className="container header-layout">
          <Link className="brand" to="/">
            <span className="brand-mark">
              <img src={mascot} width="32" height="32" alt="" />
            </span>
            <span>open-source-explore</span>
          </Link>
          <nav className="navigation" aria-label="주 메뉴">
            {navigation.map(({ to, label }) => (
              <NavLink key={to} to={to} end={to === '/'}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <button className="theme-button" type="button" onClick={toggleTheme}>
              {theme === 'light' ? '다크 모드' : '라이트 모드'}
            </button>
            <ExternalLink
              className="github-link mono"
              href="https://github.com/hyeok-personal-ai/open-source-explore"
            >
              GitHub
            </ExternalLink>
          </div>
        </div>
      </header>
      <main id="main-content" className="container page-content" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container footer-layout">
          <span className="mono">open-source-explore</span>
          <span>기술 슬롯·기여하기·코드 읽기는 화면 확인용 예시 데이터예요.</span>
        </div>
      </footer>
    </div>
  );
}
