import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SessionProvider, useSession } from '@/lib/session';
import LoginPage from '@/pages/LoginPage';
import VerifyEmailPage from '@/pages/VerifyEmailPage';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/ResetPasswordPage';
import InvitationPage from '@/pages/InvitationPage';
import WorkspaceHubPage from '@/pages/WorkspaceHubPage';
import PatientPage from '@/pages/PatientPage';
import HospitalPage from '@/pages/HospitalPage';
import HmoPage from '@/pages/HmoPage';
import EmployerPage from '@/pages/EmployerPage';
import OrganizationPage from '@/pages/OrganizationPage';
import type { WorkspaceKind } from '@/lib/services';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token } = useSession();
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function HomeRoute() {
  const { token } = useSession();
  return <Navigate to={token ? '/workspaces' : '/login'} replace />;
}

function WorkspaceRoute({ kind, children }: { kind: WorkspaceKind; children: React.ReactNode }) {
  const { token, workspace } = useSession();
  if (!token) return <Navigate to="/login" replace />;
  if (!workspace) return <Navigate to="/workspaces" replace />;
  // Backend authorization is authoritative; this only routes to the right screen shape.
  void kind;
  return <>{children}</>;
}

export default function App() {
  return (
    <SessionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRoute />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/invitation" element={<InvitationPage />} />
          <Route
            path="/workspaces"
            element={
              <ProtectedRoute>
                <WorkspaceHubPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/organization"
            element={
              <ProtectedRoute>
                <OrganizationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient"
            element={
              <ProtectedRoute>
                <PatientPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hospital"
            element={
              <WorkspaceRoute kind="HOSPITAL">
                <HospitalPage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/hmo"
            element={
              <WorkspaceRoute kind="HMO">
                <HmoPage />
              </WorkspaceRoute>
            }
          />
          <Route
            path="/employer"
            element={
              <WorkspaceRoute kind="EMPLOYER">
                <EmployerPage />
              </WorkspaceRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SessionProvider>
  );
}
