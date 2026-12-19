import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Spinner } from '@/shared/ui';
import { useAuth } from '../hooks/useAuth';

/** Защищённый маршрут: пока проверяется сессия — спиннер, без сессии — редирект на /login. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, sessionStatus } = useAuth();
  const location = useLocation();
  if (sessionStatus !== 'resolved') {
    return (
      <div className="center-screen">
        <Spinner label="Проверяем сессию…" />
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}
