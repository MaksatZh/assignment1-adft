import { useState, type FormEvent } from 'react';
import { Button } from '@/shared/ui';

export interface LoginFormProps {
  loading: boolean;
  error: string | null;
  onSubmit: (values: { email: string; password: string }) => void;
}

/** Presenter: только разметка и локальное состояние полей ввода. */
export function LoginForm({ loading, error, onSubmit }: LoginFormProps) {
  const [email, setEmail] = useState('demo@taskflow.dev');
  const [password, setPassword] = useState('demo123');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({ email, password });
  };

  return (
    <form className="form login-form" onSubmit={handleSubmit} noValidate>
      <h1>Вход в TaskFlow</h1>
      <p className="muted">Демо-доступ: demo@taskflow.dev / demo123</p>
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
      </label>
      <label>
        Пароль
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
      </label>
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" loading={loading}>
        Войти
      </Button>
    </form>
  );
}
