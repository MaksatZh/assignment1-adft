import { useState } from 'react';
import { RouterProvider } from 'react-router-dom';
import { AppProviders } from './AppProviders';
import { createDependencies } from './dependencies';
import { createAppRouter } from './router';

export function App() {
  const [deps] = useState(() => createDependencies());
  const [router] = useState(createAppRouter);
  return (
    <AppProviders deps={deps}>
      <RouterProvider router={router} future={{ v7_startTransition: true }} />
    </AppProviders>
  );
}
