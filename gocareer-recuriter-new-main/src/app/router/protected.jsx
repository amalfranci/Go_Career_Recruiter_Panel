import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/auth.store.js';

export default function ProtectedRoute() {
  const { accessToken, user } = useAuthStore();

  if (!accessToken) return <Navigate to="/login" replace />;

  // Candidate tokens must not access the recruiter app
  if (user?.role === 'candidate') return <Navigate to="/login" replace />;

  return <Outlet />;
}
