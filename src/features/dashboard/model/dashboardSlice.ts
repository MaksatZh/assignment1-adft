import { createSlice, isAnyOf } from '@reduxjs/toolkit';
import { createAppAsyncThunk, toErrorMessage, type AnalyticsSummary } from '@/shared/api';
import { dataChangedEvents, domainEvents } from '@/shared/events';
import type { RequestStatus } from '@/shared/model';
import { analyticsApi } from '../api/analyticsApi';

export interface DashboardState {
  summary: AnalyticsSummary | null;
  status: RequestStatus;
  error: string | null;
  /** true — данные устарели из-за изменений в других фичах и будут перезагружены. */
  stale: boolean;
  lastUpdated: string | null;
}

const initialState: DashboardState = { summary: null, status: 'idle', error: null, stale: false, lastUpdated: null };

export const fetchSummary = createAppAsyncThunk(
  'dashboard/fetchSummary',
  async (_: void, { extra, rejectWithValue }) => {
    try {
      return await analyticsApi.summary(extra.api);
    } catch (e) {
      return rejectWithValue(toErrorMessage(e));
    }
  },
  { condition: (_, { getState }) => (getState() as { dashboard: DashboardState }).dashboard.status !== 'loading' },
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchSummary.pending, (s) => {
      s.status = 'loading';
      s.error = null;
    })
      .addCase(fetchSummary.fulfilled, (s, { payload }) => {
        s.status = 'succeeded';
        s.summary = payload;
        s.stale = false;
        s.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchSummary.rejected, (s, { payload }) => {
        s.status = 'failed';
        s.error = payload ?? 'Не удалось загрузить аналитику';
      })
      .addCase(domainEvents.userLoggedOut, () => initialState)
      // Дашборд не знает о фичах tasks/projects — он реагирует на доменные события.
      .addMatcher(isAnyOf(...dataChangedEvents), (s) => {
        s.stale = true;
      });
  },
});

export const dashboardReducer = dashboardSlice.reducer;
type WithDashboard = { dashboard: DashboardState };
export const selectDashboard = (s: WithDashboard) => s.dashboard;
