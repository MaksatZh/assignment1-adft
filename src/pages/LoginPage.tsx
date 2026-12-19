import { LoginPage as LoginContainer } from '@/features/auth';
import { useDocumentTitle } from '@/shared/hooks';

export function LoginPage() {
  useDocumentTitle('Вход');
  return (
    <div className="center-screen">
      <div className="card login-card">
        <LoginContainer />
      </div>
    </div>
  );
}
