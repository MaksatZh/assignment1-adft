import { useCallback, useRef, useState } from 'react';
import { useClickOutside } from '@/shared/hooks';
import { Button } from '@/shared/ui';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationList } from '../ui/NotificationList';

export function NotificationBellContainer() {
  const { items, unread, markAllRead, clearAll } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);

  const toggle = () => {
    if (open) markAllRead();
    setOpen((o) => !o);
  };

  return (
    <div className="bell" ref={ref}>
      <button className="icon-btn bell-btn" onClick={toggle} aria-label={`Уведомления: ${unread} непрочитанных`}>
        🔔{unread > 0 ? <span className="bell-count">{unread}</span> : null}
      </button>
      {open ? (
        <div className="dropdown">
          <div className="dropdown-head">
            <strong>Уведомления</strong>
            <Button variant="ghost" onClick={clearAll}>
              Очистить
            </Button>
          </div>
          <NotificationList items={items} />
        </div>
      ) : null}
    </div>
  );
}
