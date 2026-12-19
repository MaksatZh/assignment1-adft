import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';
import { domainEvents } from '@/shared/events';

export type NotificationKind = 'info' | 'success' | 'error';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  message: string;
  createdAt: string;
  read: boolean;
  /** Показывать ли всплывающий тост (скрывается по таймеру, но остаётся в истории). */
  toast: boolean;
}

export interface NotificationsState {
  items: AppNotification[];
}

const MAX_ITEMS = 50;
const initialState: NotificationsState = { items: [] };

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    notify: {
      reducer(s, { payload }: PayloadAction<AppNotification>) {
        s.items.unshift(payload);
        s.items.splice(MAX_ITEMS);
      },
      // prepare-колбэк: генерация id и времени вне reducer'а сохраняет его чистым и детерминированным
      prepare(kind: NotificationKind, message: string) {
        return { payload: { id: nanoid(), kind, message, createdAt: new Date().toISOString(), read: false, toast: true } };
      },
    },
    hideToast(s, { payload }: PayloadAction<string>) {
      const n = s.items.find((i) => i.id === payload);
      if (n) n.toast = false;
    },
    markAllRead(s) {
      s.items.forEach((i) => (i.read = true));
    },
    clearAll() {
      return initialState;
    },
  },
  extraReducers: (b) => {
    b.addCase(domainEvents.userLoggedOut, () => initialState);
  },
});

export const notificationsReducer = notificationsSlice.reducer;
export const { notify, hideToast, markAllRead, clearAll } = notificationsSlice.actions;

type WithN = { notifications: NotificationsState };
export const selectNotifications = (s: WithN) => s.notifications.items;
export const selectUnreadCount = (s: WithN) => s.notifications.items.filter((i) => !i.read).length;
export const selectToasts = (s: WithN) => s.notifications.items.filter((i) => i.toast);
