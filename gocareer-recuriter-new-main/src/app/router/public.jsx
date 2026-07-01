import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/auth.store.js';

export default function PublicRoute() {
  const token = useAuthStore((s) => s.accessToken);
  return token ? <Navigate to="/dashboard" replace /> : <Outlet />;
}
