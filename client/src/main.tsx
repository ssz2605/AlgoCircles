import { StrictMode, lazy, Suspense, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import './index.css';
import { AuthProvider, useAuth } from './lib/auth';
import { ToastProvider } from './components/toast';
import AppShell from './components/AppShell';
import Landing from './pages/Landing';
import { Login, Signup } from './pages/Auth';
import Dashboard from './pages/Dashboard';
import CirclePage from './pages/Circle';
import JoinPage from './pages/Join';
import ReportPage from './pages/Report';
import NotFound from './pages/NotFound';

const Room = lazy(() => import('./pages/Room'));

function Protected({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  const loc = useLocation();
  if (!ready) return <div className="min-h-dvh" />;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />;
  return <>{children}</>;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/r/:shareId" element={<ReportPage shared />} />
            <Route path="/room/:id" element={<Protected><Suspense fallback={<div className="min-h-dvh" />}><Room /></Suspense></Protected>} />
            <Route element={<Protected><AppShell /></Protected>}>
              <Route path="/app" element={<Dashboard />} />
              <Route path="/circles/:id" element={<CirclePage />} />
              <Route path="/join/:code" element={<JoinPage />} />
              <Route path="/reports/:id" element={<ReportPage />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
