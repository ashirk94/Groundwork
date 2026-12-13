import { createBrowserRouter, Navigate } from 'react-router';
import { AppShell } from './components/layout/AppShell';
import { CertificationsPage } from './pages/CertificationsPage';
import { CodingPage } from './pages/CodingPage';
import { ExperiencePage } from './pages/ExperiencePage';
import { NetworkingPage } from './pages/NetworkingPage';
import { PortfolioDashboard } from './pages/PortfolioDashboard';
import { ProgressDashboard } from './pages/ProgressDashboard';
import { ProjectsPage } from './pages/ProjectsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="/progress" replace /> },
      // Dashboards
      { path: 'progress', element: <ProgressDashboard /> },
      { path: 'portfolio', element: <PortfolioDashboard /> },
      // Categories
      { path: 'networking', element: <NetworkingPage /> },
      { path: 'coding', element: <CodingPage /> },
      { path: 'projects', element: <ProjectsPage /> },
      { path: 'experience', element: <ExperiencePage /> },
      { path: 'certifications', element: <CertificationsPage /> },
      { path: '*', element: <Navigate to="/progress" replace /> },
    ],
  },
]);
