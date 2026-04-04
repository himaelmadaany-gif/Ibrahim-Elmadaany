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
import { Companies } from './pages/companies';
import { Leave } from './pages/leave';
import { Login } from './pages/login';
import { Register } from './pages/register';
import { PendingApproval } from './pages/pending';
import { Performance } from './pages/performance';
import { Attendance } from './pages/attendance';
import { Training } from './pages/training';
import { Settings } from './pages/settings';
import { Onboarding } from './pages/onboarding';
import { NotificationsPage } from './pages/notifications';
import { Templates } from './pages/templates';
import { PlaceholderPage } from './pages/placeholder';
import { Recruitment } from './pages/recruitment';
import { Contracts } from './pages/contracts';
import { Disciplinary } from './pages/disciplinary';
import { Wellness } from './pages/wellness';
import Records from './pages/records';
import { Timesheet } from './pages/timesheet';

// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { currentUser, isAuthReady } = useAppContext();
  
  if (!isAuthReady) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;
  }
  
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (currentUser.role === 'Pending') {
    return <Navigate to="/pending" replace />;
  }
  return <>{children}</>;
};

// Permission Route Component
const PermissionRoute = ({ children, permission }: { children: React.ReactNode, permission: string }) => {
  const { currentUser, isAuthReady, hasPermission } = useAppContext();
  
  if (!isAuthReady) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;
  }
  
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (currentUser.role === 'Pending') {
    return <Navigate to="/pending" replace />;
  }
  if (!hasPermission(permission)) {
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
          <Route path="/pending" element={<PendingApproval />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
          <Route index element={<PermissionRoute permission="dashboard"><Dashboard /></PermissionRoute>} />
          <Route path="organization" element={<PermissionRoute permission="organization"><Organization /></PermissionRoute>} />
          <Route path="companies" element={<PermissionRoute permission="companies"><Companies /></PermissionRoute>} />
          <Route path="employees" element={<PermissionRoute permission="employees"><Employees /></PermissionRoute>} />
          <Route path="employees/:id" element={<PermissionRoute permission="employees"><EmployeeDetails /></PermissionRoute>} />
          <Route path="recruitment" element={<PermissionRoute permission="recruitment"><Recruitment /></PermissionRoute>} />
          <Route path="contracts" element={<PermissionRoute permission="contracts"><Contracts /></PermissionRoute>} />
          <Route path="disciplinary" element={<PermissionRoute permission="disciplinary"><Disciplinary /></PermissionRoute>} />
          <Route path="wellness" element={<PermissionRoute permission="wellness"><Wellness /></PermissionRoute>} />
          <Route path="records" element={<PermissionRoute permission="records"><Records /></PermissionRoute>} />
          <Route path="attendance" element={<PermissionRoute permission="attendance"><Attendance /></PermissionRoute>} />
          <Route path="timesheet" element={<PermissionRoute permission="timesheets"><Timesheet /></PermissionRoute>} />
          <Route path="leave" element={<PermissionRoute permission="leave"><Leave /></PermissionRoute>} />
          <Route path="performance" element={<PermissionRoute permission="performance"><Performance /></PermissionRoute>} />
          <Route path="training" element={<PermissionRoute permission="training"><Training /></PermissionRoute>} />
          <Route path="onboarding" element={<PermissionRoute permission="onboarding"><Onboarding /></PermissionRoute>} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="templates" element={<PermissionRoute permission="templates"><Templates /></PermissionRoute>} />
          <Route path="settings" element={
            <PermissionRoute permission="settings">
              <Settings />
            </PermissionRoute>
          } />
        </Route>
        </Routes>
      </Router>
    </AppProvider>
  );
}
