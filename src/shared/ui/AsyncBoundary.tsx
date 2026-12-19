import type { ReactNode } from 'react';
import type { RequestStatus } from '../model/requestStatus';
import { ErrorState, Spinner } from './primitives';

/**
 * Единообразная отрисовка трёх состояний асинхронного запроса.
 * Контейнеры передают сюда статус из стора, а презентеры получают
 * уже гарантированно загруженные данные.
 */
export function AsyncBoundary({
  status,
  error,
  onRetry,
  hasData = false,
  loadingLabel = 'Загрузка…',
  children,
}: {
  status: RequestStatus;
  error: string | null;
  onRetry?: () => void;
  /** Если данные уже есть, при повторной загрузке показываем их, а не спиннер. */
  hasData?: boolean;
  loadingLabel?: string;
  children: ReactNode;
}) {
  if (status === 'failed' && !hasData) return <ErrorState message={error ?? 'Ошибка'} onRetry={onRetry} />;
  if ((status === 'idle' || status === 'loading') && !hasData) return <Spinner label={loadingLabel} />;
  return (
    <>
      {status === 'failed' && error ? <ErrorState message={error} onRetry={onRetry} /> : null}
      {children}
    </>
  );
}
