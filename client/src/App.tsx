import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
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

const queryClient = new QueryClient();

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
                  <Route path="/new-request" element={<NewRequest />} />
                  <Route path="/results" element={<Results />} />
                  <Route path="/track" element={<Track />} />
                  <Route path="/track/:id" element={<Track />} />
                  <Route path="/seller" element={<SellerDashboard />} />
                  <Route path="/inventory" element={<Inventory />} />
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
