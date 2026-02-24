import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Loader2, LogOut, BarChart3, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  verifyAdmin,
  storeAdminKey,
  getStoredAdminKey,
  clearAdminKey,
} from '@/services/adminApi';
import iconImage from '../../../assets/brand/icon.png';
import styles from './AdminLayout.module.css';

/** 사이드바 메뉴 정의 */
const ADMIN_MENUS = [
  { to: '/admin/analysis', label: '분석 기준 관리', icon: BarChart3 },
  { to: '/admin/tier', label: '티어 관리', icon: Layers },
] as const;

// ---- 인증 화면 ----
function AuthScreen({ onVerified }: { onVerified: () => void }) {
  const [key, setKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = getStoredAdminKey();
    if (!stored) return;
    setLoading(true);
    verifyAdmin(stored)
      .then(() => { onVerified(); })
      .catch(() => { clearAdminKey(); })
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!key.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await verifyAdmin(key.trim());
      storeAdminKey(key.trim());
      onVerified();
    } catch (err) {
      setError(err instanceof Error ? err.message : '인증 실패');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authScreen}>
      <h1 className={styles.authTitle}>관리자 인증</h1>
      <form className={styles.authForm} onSubmit={handleSubmit}>
        <input
          type="password"
          className={styles.authInput}
          placeholder="Admin API Key"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          autoFocus
        />
        <Button type="submit" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : '인증'}
        </Button>
        {error && <p className={styles.authError}>{error}</p>}
      </form>
    </div>
  );
}

/**
 * 관리자 전용 레이아웃
 * 헤더 + 좌측 사이드바 + 메인 콘텐츠
 * 인증 로직 포함 (모든 하위 페이지에 적용)
 */
export default function AdminLayout() {
  const [authed, setAuthed] = useState(false);

  const handleLogout = () => {
    clearAdminKey();
    setAuthed(false);
  };

  if (!authed) {
    return (
      <div className={styles.root}>
        <AuthScreen onVerified={() => setAuthed(true)} />
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <nav className={styles.nav}>
          <Link to="/" className={styles.brand} aria-label="DunTool 홈">
            <img src={iconImage} alt="DunTool" className={styles.brandIcon} />
            <span className={styles.brandText}>
              <span className={styles.brandDun}>Dun</span>
              <span className={styles.brandTool}>Tool</span>
            </span>
          </Link>
          <span className={styles.adminBadge}>ADMIN</span>
          <button
            type="button"
            className={styles.logoutBtn}
            onClick={handleLogout}
            title="로그아웃"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </nav>
      </header>
      <div className={styles.body}>
        <aside className={styles.sidebar}>
          <nav className={styles.sidebarNav}>
            {ADMIN_MENUS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `${styles.sidebarLink} ${isActive ? styles.sidebarLinkActive : ''}`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className={styles.main}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
