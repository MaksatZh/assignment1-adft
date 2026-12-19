import { useState, type FormEvent } from 'react';
import type { User } from '@/shared/api';
import { Avatar, Button } from '@/shared/ui';

export interface ProfileFormProps {
  user: User;
  saving: boolean;
  error: string | null;
  saved: boolean;
  onSave: (name: string) => void;
}

export function ProfileForm({ user, saving, error, saved, onSave }: ProfileFormProps) {
  const [name, setName] = useState(user.name);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSave(name);
  };
  return (
    <form className="form" onSubmit={submit}>
      <div className="profile-head">
        <Avatar name={user.name} color={user.avatarColor} />
        <div>
          <strong>{user.email}</strong>
          <div className="muted">Роль: {user.role === 'admin' ? 'администратор' : 'участник'}</div>
        </div>
      </div>
      <label>
        Имя
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      {saved && !error ? <p className="form-success">Профиль сохранён</p> : null}
      <Button type="submit" loading={saving} disabled={name.trim() === user.name}>
        Сохранить
      </Button>
    </form>
  );
}
