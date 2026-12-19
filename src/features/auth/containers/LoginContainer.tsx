import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LoginForm } from '../ui/LoginForm';

/** Container: связывает presenter с состоянием и действиями фичи. */
export function LoginContainer() {
  const { isAuthenticated, login, loginStatus, loginError } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (isAuthenticated) return <Navigate to={from} replace />;
  return <LoginForm loading={loginStatus === 'loading'} error={loginError} onSubmit={login} />;
}
