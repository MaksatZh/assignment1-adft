import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import type { LoginCredentials } from '@/shared/api';
import {
  login,
  logout,
  selectIsAuthenticated,
  selectLoginError,
  selectLoginStatus,
  selectSessionStatus,
  selectUser,
} from '../model/authSlice';

/** Фасад фичи auth: компоненты не знают о Redux, экшенах и селекторах. */
export function useAuth() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const sessionStatus = useAppSelector(selectSessionStatus);
  const loginStatus = useAppSelector(selectLoginStatus);
  const loginError = useAppSelector(selectLoginError);

  return {
    user,
    isAuthenticated,
    sessionStatus,
    loginStatus,
    loginError,
    login: useCallback((c: LoginCredentials) => dispatch(login(c)), [dispatch]),
    logout: useCallback(() => dispatch(logout()), [dispatch]),
  };
}
