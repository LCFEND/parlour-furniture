import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Message from '../ui/Message.jsx';

export default function RequireRole({ role }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) {
    return <Message title="Admins only">Sign out, then sign in with an admin account to open this page.</Message>;
  }
  return <Outlet />;
}
