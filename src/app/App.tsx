import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router';
import { HRDataProvider } from '@/app/context/hr-data-context';
import Dashboard from '@/app/pages/dashboard';
import Employees from '@/app/pages/employees';
import EmployeeDetails from '@/app/pages/employee-details';
import Attendance from '@/app/pages/attendance';
import CalendarView from '@/app/pages/calendar';
import HRManualCalendar from '@/app/pages/hr-manual-calendar';
import DailyTaskTracker from '@/app/pages/daily-task-tracker';
import Leaves from '@/app/pages/leaves';
import Login from '@/app/pages/login';
import ForgotPassword from '@/app/pages/forgot-password';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <HRDataProvider>
                <Dashboard />
              </HRDataProvider>
            </ProtectedRoute>
          }
        />
        <Route
          path="/employees"
          element={
            <ProtectedRoute>
              <HRDataProvider>
                <Employees />
              </HRDataProvider>
            </ProtectedRoute>
          }
        />
        <Route
          path="/employees/:id"
          element={
            <ProtectedRoute>
              <HRDataProvider>
                <EmployeeDetails />
              </HRDataProvider>
            </ProtectedRoute>
          }
        />
        <Route
          path="/attendance"
          element={
            <ProtectedRoute>
              <HRDataProvider>
                <Attendance />
              </HRDataProvider>
            </ProtectedRoute>
          }
        />
        <Route
          path="/calendar"
          element={
            <ProtectedRoute>
              <HRDataProvider>
                <CalendarView />
              </HRDataProvider>
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr-manual-calendar"
          element={
            <ProtectedRoute>
              <HRDataProvider>
                <HRManualCalendar />
              </HRDataProvider>
            </ProtectedRoute>
          }
        />
        <Route
          path="/daily-task-tracker"
          element={
            <ProtectedRoute>
              <HRDataProvider>
                <DailyTaskTracker />
              </HRDataProvider>
            </ProtectedRoute>
          }
        />
        <Route
          path="/leaves"
          element={
            <ProtectedRoute>
              <HRDataProvider>
                <Leaves />
              </HRDataProvider>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}