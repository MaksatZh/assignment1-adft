import type { ApiClient, AuthResponse, LoginCredentials, User } from '@/shared/api';

/** Слой доступа к данным фичи auth: только HTTP, без состояния и UI. */
export const authApi = {
  login: (api: ApiClient, credentials: LoginCredentials) => api.post<AuthResponse>('/auth/login', credentials),
  me: (api: ApiClient) => api.get<User>('/auth/me'),
  updateProfile: (api: ApiClient, patch: { name: string }) => api.patch<User>('/users/me', patch),
};
