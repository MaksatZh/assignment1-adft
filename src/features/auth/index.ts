/**
 * Публичный API фичи auth. Всё, что не экспортировано здесь, — внутренняя
 * реализация, и другие модули не должны на неё опираться (проверяется ESLint).
 */
export { authReducer, restoreSession, logout, selectUser, selectIsAuthenticated } from './model/authSlice';
export type { AuthState } from './model/authSlice';
export { useAuth } from './hooks/useAuth';
export { LoginContainer as LoginPage } from './containers/LoginContainer';
export { ProfileContainer as ProfilePanel } from './containers/ProfileContainer';
export { RequireAuth } from './containers/RequireAuth';
export { UserMenuContainer as UserMenu } from './containers/UserMenuContainer';
