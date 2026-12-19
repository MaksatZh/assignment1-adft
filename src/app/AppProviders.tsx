import { useEffect, useState, type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { restoreSession } from '@/features/auth';
import type { ThunkExtra } from '@/shared/api';
import { ThemeProvider } from '@/shared/ui';
import { ApiContext } from './ApiContext';
import { makeStore, type AppStore } from './store';

export function AppProviders({ deps, store: givenStore, children }: { deps: ThunkExtra; store?: AppStore; children: ReactNode }) {
  const [store] = useState(() => givenStore ?? makeStore(deps));
  useEffect(() => {
    if (store.getState().auth.sessionStatus === 'unknown') store.dispatch(restoreSession());
  }, [store]);
  return (
    <ApiContext.Provider value={deps}>
      <Provider store={store}>
        <ThemeProvider>{children}</ThemeProvider>
      </Provider>
    </ApiContext.Provider>
  );
}
