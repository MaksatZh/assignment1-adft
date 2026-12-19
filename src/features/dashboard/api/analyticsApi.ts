import type { AnalyticsSummary, ApiClient } from '@/shared/api';

export const analyticsApi = {
  summary: (api: ApiClient) => api.get<AnalyticsSummary>('/analytics/summary'),
};
