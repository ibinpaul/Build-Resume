import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Sidebar } from '../components/layout/Sidebar';

// Placeholder Pages for Route Validation
const DashboardPage = () => <div className="p-6"><h1 className="text-xl font-bold">Dashboard Overview</h1></div>;
const ProfilePage = () => <div className="p-6"><h1 className="text-xl font-bold">Master Profile Builder</h1></div>;
const LoginPage = () => <div className="p-6"><h1 className="text-xl font-bold">Login Page</h1></div>;

const ProtectedLayout = ({ user, onLogout }) => {
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col">
      <Navbar user={user} onLogout={onLogout} />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export const AppRoutes = ({ user, onLogout }) => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<div className="p-6"><h1 className="text-xl font-bold">Register Page</h1></div>} />

      {/* Protected Routes */}
      <Route element={<ProtectedLayout user={user} onLogout={onLogout} />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/resumes" element={<div className="p-6"><h1 className="text-xl font-bold">My Resumes</h1></div>} />
        <Route path="/integrations" element={<div className="p-6"><h1 className="text-xl font-bold">Integrations</h1></div>} />
      </Route>

      {/* Redirect Root */}
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />
    </Routes>
  );
};