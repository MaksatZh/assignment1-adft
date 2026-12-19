import type { ApiClient, NewProject, Project } from '@/shared/api';

export const projectsApi = {
  list: (api: ApiClient) => api.get<Project[]>('/projects'),
  create: (api: ApiClient, input: NewProject) => api.post<Project>('/projects', input),
};
