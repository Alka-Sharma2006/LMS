import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Loader } from '../components/common/Loader';
import { getDashboardPath } from '../utils/permissions';

export function RoleRoute({ allowedRoles = [] }) {
  const { role, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <Loader fullScreen label="Checking permissions..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to={getDashboardPath(role)} replace />;
  }

  return <Outlet />;
}
