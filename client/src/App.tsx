import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './store/authStore';
import ProtectedRoute from './routes/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';

// Features Pages Imports
import Login from './features/auth/Login';
import Dashboard from './features/dashboard/Dashboard';
import Patients from './features/patients/Patients';
import Doctors from './features/doctors/Doctors';
import Appointments from './features/appointments/Appointments';
import Billing from './features/billing/Billing';
import Pharmacy from './features/pharmacy/Pharmacy';
import Laboratory from './features/laboratory/Laboratory';
import Reports from './features/reports/Reports';
import Settings from './features/settings/Settings';
import { ShieldAlert, Loader2 } from 'lucide-react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Unauthorized Page
const UnauthorizedPage: React.FC = () => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950 p-6 text-center font-sans">
    <ShieldAlert className="w-16 h-16 text-rose-500 mb-4 animate-bounce" />
    <h1 className="text-2xl font-extrabold text-slate-950 dark:text-white">Privileged Access Denied</h1>
    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-md leading-relaxed font-medium">
      Your clinical staff account does not possess the credentials required to audit this module. Contact the medical administrator if you require authorization.
    </p>
    <a
      href="/"
      className="mt-6 px-5 py-2.5 bg-primary hover:bg-primary/95 text-white font-semibold rounded-xl text-sm transition-all shadow"
    >
      Return to Dashboard
    </a>
  </div>
);

// 404 Page
const NotFoundPage: React.FC = () => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950 p-6 text-center font-sans">
    <ShieldAlert className="w-16 h-16 text-amber-500 mb-4" />
    <h1 className="text-2xl font-extrabold text-slate-950 dark:text-white">404 - Registry Not Found</h1>
    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-md font-medium">
      The clinical directory path you entered could not be resolved on the database server.
    </p>
    <a
      href="/"
      className="mt-6 px-5 py-2.5 bg-primary text-white font-semibold rounded-xl text-sm shadow"
    >
      Return to Dashboard
    </a>
  </div>
);

export const App: React.FC = () => {
  const { checkAuth, isLoading } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="mt-4 text-xs font-semibold text-slate-500">
          Loading EHR clinical security database...
        </p>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public Authentication Route */}
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          {/* Secure Layout Outlets */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            {/* Dashboard (All roles) */}
            <Route index element={<Dashboard />} />

            {/* Patients Registry (All roles) */}
            <Route path="patients" element={<Patients />} />

            {/* Doctors (All roles) */}
            <Route path="doctors" element={<Doctors />} />

            {/* Appointments booking & calendars (All roles) */}
            <Route path="appointments" element={<Appointments />} />

            {/* Invoicing and Ledgers (Admin & Receptionist only) */}
            <Route
              path="billing"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'RECEPTIONIST']}>
                  <Billing />
                </ProtectedRoute>
              }
            />

            {/* Pharmacy stocks (All roles) */}
            <Route path="pharmacy" element={<Pharmacy />} />

            {/* Laboratory testing (All roles) */}
            <Route path="laboratory" element={<Laboratory />} />

            {/* Reports & auditable files (Admin only) */}
            <Route
              path="reports"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <Reports />
                </ProtectedRoute>
              }
            />

            {/* Global parameters settings (All roles) */}
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* Catch all fallback routes */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
};
export default App;
