import type { Project, Task, User } from '../contracts';

const day = 24 * 60 * 60 * 1000;
const iso = (offsetDays: number) => new Date(Date.now() + offsetDays * day).toISOString();

export interface MockDb {
  users: Array<User & { password: string }>;
  sessions: Record<string, string>; // token -> userId
  projects: Project[];
  tasks: Task[];
}

export function createSeed(): MockDb {
  const projects: Project[] = [
    { id: 'p1', name: 'Мобильное приложение', description: 'Клиент для iOS и Android', color: '#6366f1', createdAt: iso(-30) },
    { id: 'p2', name: 'Редизайн сайта', description: 'Новый лендинг и личный кабинет', color: '#10b981', createdAt: iso(-20) },
    { id: 'p3', name: 'Аналитическая платформа', description: 'Внутренние BI-дашборды', color: '#f59e0b', createdAt: iso(-10) },
  ];
  const t = (
    id: string,
    projectId: string,
    title: string,
    status: Task['status'],
    priority: Task['priority'],
    assignee: string,
    due: number,
    completedDaysAgo: number | null = null,
  ): Task => ({
    id,
    projectId,
    title,
    description: '',
    status,
    priority,
    assignee,
    dueDate: iso(due),
    createdAt: iso(-15),
    completedAt: completedDaysAgo === null ? null : iso(-completedDaysAgo),
  });
  const tasks: Task[] = [
    t('t1', 'p1', 'Экран авторизации', 'done', 'high', 'Анна', -5, 6),
    t('t2', 'p1', 'Push-уведомления', 'in_progress', 'medium', 'Иван', 3),
    t('t3', 'p1', 'Офлайн-режим', 'todo', 'low', 'Анна', 10),
    t('t4', 'p1', 'Интеграция с платежами', 'todo', 'high', 'Максим', -1),
    t('t5', 'p2', 'Дизайн-система', 'done', 'high', 'Ольга', -3, 4),
    t('t6', 'p2', 'Главная страница', 'done', 'medium', 'Ольга', -2, 2),
    t('t7', 'p2', 'Личный кабинет', 'in_progress', 'high', 'Максим', 5),
    t('t8', 'p2', 'SEO-оптимизация', 'todo', 'low', 'Иван', 14),
    t('t9', 'p3', 'Модель данных', 'done', 'high', 'Максим', -4, 1),
    t('t10', 'p3', 'Графики выручки', 'in_progress', 'medium', 'Анна', 2),
    t('t11', 'p3', 'Экспорт в CSV', 'todo', 'medium', 'Ольга', 7),
    t('t12', 'p3', 'Ролевая модель доступа', 'done', 'medium', 'Иван', -1, 0),
  ];
  return {
    users: [
      { id: 'u1', name: 'Демо Пользователь', email: 'demo@taskflow.dev', password: 'demo123', role: 'admin', avatarColor: '#6366f1' },
    ],
    sessions: {},
    projects,
    tasks,
  };
}
