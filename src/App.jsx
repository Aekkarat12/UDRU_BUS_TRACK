import { Navigate, Outlet, Route, Routes, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';

// Layout Components
import AdminLayout from './components/AdminLayout.jsx';
import MainLayout from './components/MainLayout.jsx';

// Page Imports
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import DriverDashboardPage from './pages/DriverDashboardPage.jsx';
import DriverManagementPage from './pages/DriverManagementPage.jsx';
import LocationManagementPage from './pages/LocationManagementPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MapPage from './pages/MapPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ScheduleManagementPage from './pages/ScheduleManagementPage.jsx'; // 1. เปลี่ยนชื่อ import ให้ตรง
import TimetablePage from './pages/TimetablePage.jsx';
import UserManagementPage from './pages/UserManagementPage.jsx';

import RouteSelectionPage from './pages/RouteSelectionPage.jsx';
import RouteDetailPage from './pages/RouteDetailPage.jsx';

import AdminRouteManagementPage from './pages/AdminRouteManagementPage';

import AdminStopManagementPage from './pages/AdminStopManagementPage';

const ProtectedRoute = () => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div>Loading...</div>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

const PublicRoute = () => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div>Loading...</div>;
  if (!user) {
    return <Outlet />;
  }
  if (user.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  if (user.role === 'driver') {
    return <Navigate to="/driver/dashboard" replace />;
  }
  return <Navigate to="/dashboard" replace />;
};

const RoleBasedLayout = () => {
    const { user } = useAuth();
    if (user?.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user?.role === 'driver') return <Navigate to="/driver/dashboard" replace />;
    return <Navigate to="/dashboard" replace />;
};

function App() {
  const navigate = useNavigate();

  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage onSwitchToRegister={() => navigate('/register')} />} />
        <Route path="/register" element={<RegisterPage onSwitchToLogin={() => navigate('/login')} />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        
        {/* Student Layout and Routes */}
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/timetable" element={<TimetablePage />} />
          <Route path="/routemapdriver" element={<RouteSelectionPage />} />
          <Route path="/routemapdriver/:lineId" element={<RouteDetailPage />} />
        </Route>

        {/* Admin Layout and Routes */}
        <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="users" element={<UserManagementPage />} />
            <Route path="drivers" element={<DriverManagementPage />} />
            <Route path="locations" element={<LocationManagementPage />} />
            <Route path="schedules" element={<ScheduleManagementPage />} /> 
            <Route path="/admin/routes" element={<AdminRouteManagementPage />} />
            <Route path="/admin/stops" element={<AdminStopManagementPage />} />
        </Route>

        {/* Driver and other standalone routes */}
        <Route path="/driver/dashboard" element={<DriverDashboardPage />} />
        <Route path="/map" element={<MapPage />} />
        
        {/* Redirect for root path */}
        <Route path="/" element={<RoleBasedLayout />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;