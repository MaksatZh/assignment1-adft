/**
 * Контракты REST API (DTO). Это единственное место, где описана форма данных,
 * приходящих с сервера. Фичи импортируют отсюда типы, но не знают, откуда данные
 * берутся на самом деле (мок или реальный backend).
 */
export type ID = string;

export interface User {
  id: ID;
  name: string;
  email: string;
  role: 'admin' | 'member';
  avatarColor: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface Project {
  id: ID;
  name: string;
  description: string;
  color: string;
  createdAt: string;
}

export type NewProject = Pick<Project, 'name' | 'description' | 'color'>;

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: ID;
  projectId: ID;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  dueDate: string;
  createdAt: string;
  completedAt: string | null;
}

export type NewTask = Pick<Task, 'projectId' | 'title' | 'description' | 'priority' | 'assignee' | 'dueDate'>;
export type TaskPatch = Partial<Pick<Task, 'title' | 'description' | 'status' | 'priority' | 'assignee' | 'dueDate'>>;

export interface AnalyticsSummary {
  totals: { projects: number; tasks: number; done: number; overdue: number };
  byStatus: Record<TaskStatus, number>;
  byProject: Array<{ projectId: ID; name: string; color: string; total: number; done: number }>;
  completedByDay: Array<{ date: string; count: number }>;
}
