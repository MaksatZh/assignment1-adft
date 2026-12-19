export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('ru-RU', { day: '2-digit', month: 'short' });

export const isOverdue = (dueDate: string, status: string, now = new Date()) =>
  status !== 'done' && new Date(dueDate).getTime() < new Date(now.toDateString()).getTime();

export const uid = (prefix = 'id') => `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
