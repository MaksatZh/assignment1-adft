import { ProfilePanel } from '@/features/auth';
import { useDocumentTitle } from '@/shared/hooks';

export function ProfilePage() {
  useDocumentTitle('Профиль');
  return <ProfilePanel />;
}
