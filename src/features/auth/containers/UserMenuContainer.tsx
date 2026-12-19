import { Link } from 'react-router-dom';
import { Avatar, Button } from '@/shared/ui';
import { useAuth } from '../hooks/useAuth';

export function UserMenuContainer() {
  const { user, logout } = useAuth();
  if (!user) return null;
  return (
    <div className="user-menu">
      <Link to="/profile" className="user-link" title="Профиль">
        <Avatar name={user.name} color={user.avatarColor} />
        <span className="hide-sm">{user.name}</span>
      </Link>
      <Button variant="ghost" onClick={logout}>
        Выйти
      </Button>
    </div>
  );
}
