import React from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { ErrorBoundary } from './components/error-boundary';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectsListPage } from './pages/projects/ProjectsListPage';
import { ProjectDetailPage } from './pages/projects/ProjectDetailPage';
import { ProjectCreatePage } from './pages/projects/ProjectCreatePage';
import { SourceUploadPage } from './pages/sources/SourceUploadPage';
import { SourceDetailPage } from './pages/sources/SourceDetailPage';
import { ProcessingRunsListPage } from './pages/processing/ProcessingRunsListPage';
import { ProcessingRunDetailPage } from './pages/processing/ProcessingRunDetailPage';
import { DatasetsListPage } from './pages/datasets/DatasetsListPage';
import { DatasetDetailPage } from './pages/datasets/DatasetDetailPage';
import { IntegrationsListPage } from './pages/integrations/IntegrationsListPage';
import { IntegrationDetailPage } from './pages/integrations/IntegrationDetailPage';
import { ProfileSettingsPage } from './pages/settings/ProfileSettingsPage';
import { OrganizationSettingsPage } from './pages/settings/OrganizationSettingsPage';

function Router() {
  const { user, isLoading } = useAuth();
  const path = window.location.pathname;

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div>Loading...</div>
      </div>
    );
  }

  // Public routes
  if (path === '/login') return <LoginPage />;
  if (path === '/register') return <RegisterPage />;
  if (path === '/forgot-password') return <ForgotPasswordPage />;
  if (path === '/reset-password') return <ResetPasswordPage />;

  // Redirect to login if not authenticated
  if (!user) {
    window.location.href = '/login';
    return null;
  }

  // Authenticated routes
  if (path === '/' || path === '') return <DashboardPage />;
  if (path === '/projects') return <ProjectsListPage />;
  if (path === '/projects/new') return <ProjectCreatePage />;
  if (/^\/projects\/\d+\/sources\/upload$/.test(path)) return <SourceUploadPage />;
  if (/^\/projects\/\d+\/processing$/.test(path)) return <ProcessingRunsListPage />;
  if (/^\/projects\/\d+$/.test(path)) return <ProjectDetailPage />;
  if (/^\/sources\/\d+$/.test(path)) return <SourceDetailPage />;
  if (/^\/processing\/\d+$/.test(path)) return <ProcessingRunDetailPage />;
  if (path === '/datasets') return <DatasetsListPage />;
  if (/^\/datasets\/\d+$/.test(path)) return <DatasetDetailPage />;
  if (path === '/integrations') return <IntegrationsListPage />;
  if (path === '/integrations/new') return <IntegrationDetailPage />;
  if (/^\/integrations\/\d+$/.test(path)) return <IntegrationDetailPage />;
  if (path === '/settings/profile') return <ProfileSettingsPage />;
  if (path === '/settings/organization') return <OrganizationSettingsPage />;

  // 404
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>404</h1>
      <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.5rem' }}>Page not found</p>
      <a href="/" style={{ marginTop: '1rem' }}>Go to Dashboard</a>
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router />
      </AuthProvider>
    </ErrorBoundary>
  );
}
