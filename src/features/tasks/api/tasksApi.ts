import type { ApiClient, ID, NewTask, Task, TaskPatch } from '@/shared/api';

export const tasksApi = {
  list: (api: ApiClient, projectId?: ID) =>
    api.get<Task[]>(projectId ? `/tasks?projectId=${encodeURIComponent(projectId)}` : '/tasks'),
  create: (api: ApiClient, input: NewTask) => api.post<Task>('/tasks', input),
  update: (api: ApiClient, id: ID, patch: TaskPatch) => api.patch<Task>(`/tasks/${id}`, patch),
  remove: (api: ApiClient, id: ID) => api.delete<{ id: ID }>(`/tasks/${id}`),
};
