import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AppShell } from './components/layout/AppShell';
import { Home } from './pages/Home';
import { NewRequest } from './pages/NewRequest';
import { Results } from './pages/Results';
import { Track } from './pages/Track';
import { SellerDashboard } from './pages/SellerDashboard';
import { Inventory } from './pages/Inventory';
import { Impact } from './pages/Impact';
import { Scale } from './pages/Scale';
import { Styleguide } from './pages/Styleguide';
import { Login } from './pages/Login';
import { useAuthStore } from './store/auth';
import { useUiStore } from './store/ui';

const queryClient = new QueryClient();

function RequireRole({ role, children }: { role: 'BUYER' | 'SELLER'; children: React.ReactElement }) {
  const { user, hydrated } = useAuthStore();
  const demoRunning = useUiStore((s) => s.demoRunning);

  if (demoRunning) {
    return children;
  }

  if (!hydrated) {
    return <div className="p-8 font-mono text-xs text-muted">Checking access...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== role) {
    return <Navigate to={user.role === 'SELLER' ? '/seller' : '/new-request'} replace />;
  }

  return children;
}

export function App() {
  const hydrate = useAuthStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="*"
            element={
              <AppShell>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route
                    path="/new-request"
                    element={
                      <RequireRole role="BUYER">
                        <NewRequest />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/results"
                    element={
                      <RequireRole role="BUYER">
                        <Results />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/track"
                    element={
                      <RequireRole role="BUYER">
                        <Track />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/track/:id"
                    element={
                      <RequireRole role="BUYER">
                        <Track />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/seller"
                    element={
                      <RequireRole role="SELLER">
                        <SellerDashboard />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="/inventory"
                    element={
                      <RequireRole role="SELLER">
                        <Inventory />
                      </RequireRole>
                    }
                  />
                  <Route path="/impact" element={<Impact />} />
                  <Route path="/scale" element={<Scale />} />
                  <Route path="/styleguide" element={<Styleguide />} />
                  <Route path="*" element={<Home />} />
                </Routes>
              </AppShell>
            }
          />
        </Routes>
        <Toaster position="top-right" />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
