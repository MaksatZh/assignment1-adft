import { useToasts } from '../hooks/useNotifications';
import { ToastStack } from '../ui/ToastStack';

export function ToastContainer() {
  const { toasts, dismiss } = useToasts();
  return <ToastStack toasts={toasts} onDismiss={dismiss} />;
}
