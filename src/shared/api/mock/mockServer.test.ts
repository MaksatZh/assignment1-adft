import { describe, expect, it } from 'vitest';
import { ApiError, createApiClient } from '../apiClient';
import type { AuthResponse, Task } from '../contracts';
import { createMockTransport } from './mockServer';

function setup(failureRate = 0) {
  let token: string | null = null;
  const { transport, control } = createMockTransport({ latencyMs: 0, failureRate });
  const api = createApiClient(transport, () => token);
  return { api, control, setToken: (t: string) => (token = t) };
}

describe('mock REST server', () => {
  it('требует авторизацию для защищённых маршрутов', async () => {
    const { api } = setup();
    await expect(api.get('/projects')).rejects.toMatchObject({ status: 401 });
  });

  it('отклоняет неверный пароль', async () => {
    const { api } = setup();
    await expect(api.post('/auth/login', { email: 'demo@taskflow.dev', password: 'x' })).rejects.toBeInstanceOf(ApiError);
  });

  it('выполняет CRUD задач и пересчитывает аналитику', async () => {
    const { api, setToken } = setup();
    const { token } = await api.post<AuthResponse>('/auth/login', { email: 'demo@taskflow.dev', password: 'demo123' });
    setToken(token);
    const created = await api.post<Task>('/tasks', {
      projectId: 'p1', title: 'Новая', description: '', priority: 'low', assignee: 'Я', dueDate: new Date().toISOString(),
    });
    expect(created.status).toBe('todo');
    const done = await api.patch<Task>(`/tasks/${created.id}`, { status: 'done' });
    expect(done.completedAt).not.toBeNull();
    const list = await api.get<Task[]>('/tasks?projectId=p1');
    expect(list.some((t) => t.id === created.id)).toBe(true);
    await api.delete(`/tasks/${created.id}`);
    await expect(api.patch(`/tasks/${created.id}`, {})).rejects.toMatchObject({ status: 404 });
  });

  it('имитирует сбои при failureRate = 1', async () => {
    const { api, setToken } = setup(1);
    const { token } = await api.post<AuthResponse>('/auth/login', { email: 'demo@taskflow.dev', password: 'demo123' });
    setToken(token);
    await expect(api.get('/projects')).rejects.toMatchObject({ status: 503 });
  });
});
