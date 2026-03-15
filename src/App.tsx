/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';
import { Layout } from './components/layout';
import { Dashboard } from './pages/dashboard';
import { Employees } from './pages/employees';
import { EmployeeDetails } from './pages/employee-details';
import { Organization } from './pages/organization';
import { Leave } from './pages/leave';
import { Login } from './pages/login';
import { Register } from './pages/register';
import { Performance } from './pages/performance';
import { Attendance } from './pages/attendance';
import { Training } from './pages/training';
import { Settings } from './pages/settings';
import { Onboarding } from './pages/onboarding';
import { PlaceholderPage } from './pages/placeholder';

// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { currentUser } = useAppContext();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

// Admin Route Component
const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { currentUser } = useAppContext();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (currentUser.role !== 'Admin') {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

export default function App() {
  return (
    <AppProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
          <Route index element={<Dashboard />} />
          <Route path="organization" element={<Organization />} />
          <Route path="employees" element={<Employees />} />
          <Route path="employees/:id" element={<EmployeeDetails />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="leave" element={<Leave />} />
          <Route path="performance" element={<Performance />} />
          <Route path="training" element={<Training />} />
          <Route path="onboarding" element={<Onboarding />} />
          <Route path="settings" element={
            <AdminRoute>
              <Settings />
            </AdminRoute>
          } />
        </Route>
        </Routes>
      </Router>
    </AppProvider>
  );
}
