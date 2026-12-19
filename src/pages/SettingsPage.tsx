import { SettingsPanel } from '@/features/settings';
import { useDocumentTitle } from '@/shared/hooks';

export function SettingsPage() {
  useDocumentTitle('Настройки');
  return <SettingsPanel />;
}
