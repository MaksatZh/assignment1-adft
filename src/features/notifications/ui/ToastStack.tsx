import type { AppNotification } from '../model/notificationsSlice';

export function ToastStack({ toasts, onDismiss }: { toasts: AppNotification[]; onDismiss: (id: string) => void }) {
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.slice(0, 4).map((t) => (
        <div key={t.id} className={`toast toast-${t.kind}`} role={t.kind === 'error' ? 'alert' : 'status'}>
          <span className="grow">{t.message}</span>
          <button className="icon-btn" onClick={() => onDismiss(t.id)} aria-label="Закрыть">
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
