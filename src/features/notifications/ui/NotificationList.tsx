import type { AppNotification } from '../model/notificationsSlice';

const ICON = { info: 'ℹ️', success: '✅', error: '⚠️' } as const;

export function NotificationList({ items }: { items: AppNotification[] }) {
  if (items.length === 0) return <p className="muted small pad">Уведомлений нет</p>;
  return (
    <ul className="notification-list">
      {items.map((n) => (
        <li key={n.id} className={n.read ? '' : 'unread'}>
          <span>{ICON[n.kind]}</span>
          <span className="grow">{n.message}</span>
          <time className="muted small">{new Date(n.createdAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</time>
        </li>
      ))}
    </ul>
  );
}
