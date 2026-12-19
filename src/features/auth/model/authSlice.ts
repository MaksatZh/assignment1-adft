import { createSlice } from '@reduxjs/toolkit';
import { createAppAsyncThunk, toErrorMessage, type LoginCredentials, type User } from '@/shared/api';
import { domainEvents } from '@/shared/events';
import { tokenStorage } from '@/shared/lib';
import type { RequestStatus } from '@/shared/model';
import { authApi } from '../api/authApi';

export interface AuthState {
  user: User | null;
  /** Проверка сохранённой сессии при старте приложения. */
  sessionStatus: 'unknown' | 'checking' | 'resolved';
  loginStatus: RequestStatus;
  loginError: string | null;
  profileStatus: RequestStatus;
  profileError: string | null;
}

const initialState: AuthState = {
  user: null,
  sessionStatus: 'unknown',
  loginStatus: 'idle',
  loginError: null,
  profileStatus: 'idle',
  profileError: null,
};

export const login = createAppAsyncThunk('auth/login', async (credentials: LoginCredentials, { extra, dispatch, rejectWithValue }) => {
  try {
    const res = await authApi.login(extra.api, credentials);
    tokenStorage.set(res.token);
    dispatch(domainEvents.userLoggedIn({ name: res.user.name }));
    return res.user;
  } catch (e) {
    return rejectWithValue(toErrorMessage(e));
  }
});

export const restoreSession = createAppAsyncThunk('auth/restoreSession', async (_: void, { extra, rejectWithValue }) => {
  if (!tokenStorage.get()) return rejectWithValue('no-token');
  try {
    return await authApi.me(extra.api);
  } catch (e) {
    tokenStorage.clear();
    return rejectWithValue(toErrorMessage(e));
  }
});

export const logout = createAppAsyncThunk('auth/logout', async (_: void, { dispatch }) => {
  tokenStorage.clear();
  // Остальные фичи сбрасывают свои данные, подписавшись на это событие.
  dispatch(domainEvents.userLoggedOut());
});

export const updateProfile = createAppAsyncThunk('auth/updateProfile', async (patch: { name: string }, { extra, rejectWithValue }) => {
  try {
    return await authApi.updateProfile(extra.api, patch);
  } catch (e) {
    return rejectWithValue(toErrorMessage(e));
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearLoginError(state) {
      state.loginError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loginStatus = 'loading';
        state.loginError = null;
      })
      .addCase(login.fulfilled, (state, { payload }) => {
        state.loginStatus = 'succeeded';
        state.user = payload;
        state.sessionStatus = 'resolved';
      })
      .addCase(login.rejected, (state, { payload }) => {
        state.loginStatus = 'failed';
        state.loginError = payload ?? 'Ошибка входа';
      })
      .addCase(restoreSession.pending, (state) => {
        state.sessionStatus = 'checking';
      })
      .addCase(restoreSession.fulfilled, (state, { payload }) => {
        state.sessionStatus = 'resolved';
        state.user = payload;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.sessionStatus = 'resolved';
        state.user = null;
      })
      .addCase(updateProfile.pending, (state) => {
        state.profileStatus = 'loading';
        state.profileError = null;
      })
      .addCase(updateProfile.fulfilled, (state, { payload }) => {
        state.profileStatus = 'succeeded';
        state.user = payload;
      })
      .addCase(updateProfile.rejected, (state, { payload }) => {
        state.profileStatus = 'failed';
        state.profileError = payload ?? 'Не удалось сохранить профиль';
      })
      .addCase(domainEvents.userLoggedOut, () => ({ ...initialState, sessionStatus: 'resolved' as const }));
  },
  selectors: {
    selectUser: (s) => s.user,
    selectIsAuthenticated: (s) => s.user !== null,
    selectSessionStatus: (s) => s.sessionStatus,
  },
});

export const authReducer = authSlice.reducer;
export const { clearLoginError } = authSlice.actions;
export const { selectUser, selectIsAuthenticated, selectSessionStatus } = authSlice.selectors;
export const selectLoginStatus = (s: { auth: AuthState }) => s.auth.loginStatus;
export const selectLoginError = (s: { auth: AuthState }) => s.auth.loginError;
export const selectProfileStatus = (s: { auth: AuthState }) => s.auth.profileStatus;
export const selectProfileError = (s: { auth: AuthState }) => s.auth.profileError;
