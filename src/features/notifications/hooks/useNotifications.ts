import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { clearAll, hideToast, markAllRead, selectNotifications, selectToasts, selectUnreadCount } from '../model/notificationsSlice';

export function useNotifications() {
  const dispatch = useAppDispatch();
  return {
    items: useAppSelector(selectNotifications),
    unread: useAppSelector(selectUnreadCount),
    markAllRead: useCallback(() => dispatch(markAllRead()), [dispatch]),
    clearAll: useCallback(() => dispatch(clearAll()), [dispatch]),
  };
}

export function useToasts() {
  const dispatch = useAppDispatch();
  return {
    toasts: useAppSelector(selectToasts),
    dismiss: useCallback((id: string) => dispatch(hideToast(id)), [dispatch]),
  };
}
