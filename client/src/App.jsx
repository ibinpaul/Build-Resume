import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { WorkspaceLayout } from './components/layout/WorkspaceLayout';
import { LoginPage } from './pages/Auth/LoginPage';
import { RegisterPage } from './pages/Auth/RegisterPage';
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { ResumeBuilderPage } from './pages/Builder/ResumeBuilderPage';
import { SettingsPage } from './pages/Settings/SettingsPage';

export default function App() {
  const { user } = useAuth();
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={user ? <WorkspaceLayout /> : <Navigate to="/login" replace />}>
          <Route path="/dashboard" element={<DashboardPage view="dashboard" />} />
          <Route path="/profile" element={<DashboardPage view="profile" />} />
          <Route path="/integrations" element={<DashboardPage view="integrations" />} />
          <Route path="/builder" element={<ResumeBuilderPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </ThemeProvider>
  );
}
