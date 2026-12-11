import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { SiteShell } from '../components/layout/SiteShell';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { appRoutes } from './routes';

export function App() {
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.pathname !== '/') {
      (window as any).__PREGAME_DISMISS_LOADER?.();
    }
  }, []);

  return (
    <ErrorBoundary>
      <SiteShell>
        <Routes>
          {appRoutes.map((route) => (
            <Route key={route.path} path={route.path} element={route.element} />
          ))}
        </Routes>
      </SiteShell>
    </ErrorBoundary>
  );
}