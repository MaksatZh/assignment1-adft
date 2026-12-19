import { useCallback, useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { fetchSummary, selectDashboard } from '../model/dashboardSlice';

/** Загружает сводку при открытии дашборда и автоматически обновляет её, если данные устарели. */
export function useDashboard() {
  const dispatch = useAppDispatch();
  const state = useAppSelector(selectDashboard);
  const { status, stale } = state;
  const statusOnMount = useRef(status);

  // Если прошлая загрузка завершилась ошибкой — при повторном открытии пробуем снова.
  useEffect(() => {
    if (statusOnMount.current === 'failed') dispatch(fetchSummary());
  }, [dispatch]);

  useEffect(() => {
    if (status === 'idle' || (stale && status !== 'loading' && status !== 'failed')) {
      dispatch(fetchSummary());
    }
  }, [status, stale, dispatch]);

  return { ...state, reload: useCallback(() => dispatch(fetchSummary()), [dispatch]) };
}
