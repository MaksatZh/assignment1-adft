import { createContext, useContext } from 'react';
import type { ThunkExtra } from '@/shared/api';

/** DI для React-дерева: те же зависимости, что получают thunk'и. */
export const ApiContext = createContext<ThunkExtra | null>(null);

export function useApi(): ThunkExtra {
  const ctx = useContext(ApiContext);
  if (!ctx) throw new Error('useApi должен вызываться внутри <AppProviders>');
  return ctx;
}
