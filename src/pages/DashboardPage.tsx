import { Dashboard } from '@/features/dashboard';
import { useDocumentTitle } from '@/shared/hooks';

/** Страницы — тонкий слой композиции фич под конкретный маршрут. */
export function DashboardPage() {
  useDocumentTitle('Дашборд');
  return (
    <>
      <h1>Дашборд</h1>
      <Dashboard />
    </>
  );
}
