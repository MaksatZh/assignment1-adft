import { NavLink, Outlet } from 'react-router-dom';
import { UserMenu } from '@/features/auth';
import { NotificationBell, Toasts } from '@/features/notifications';
import { useTheme } from '@/shared/ui';

/** Каркас приложения: компонует виджеты из разных фич, но сам не содержит бизнес-логики. */
export function AppLayout() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div className="layout">
      <header className="topbar">
        <span className="logo">◆ TaskFlow</span>
        <nav className="nav">
          <NavLink to="/" end>
            Дашборд
          </NavLink>
          <NavLink to="/projects">Проекты</NavLink>
          <NavLink to="/settings">Настройки</NavLink>
        </nav>
        <div className="topbar-right">
          <button className="icon-btn" onClick={toggleTheme} aria-label="Сменить тему">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          <NotificationBell />
          <UserMenu />
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
      <Toasts />
    </div>
  );
}
