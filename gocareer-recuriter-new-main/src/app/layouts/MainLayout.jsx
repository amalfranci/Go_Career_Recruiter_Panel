import { Navigate, Outlet } from 'react-router-dom';
import Sidebar from '../../components/shared/Sidebar.jsx';
import { LayoutShellProvider } from './LayoutShellContext.jsx';
import { useAuthStore } from '../store/auth.store.js';

export default function MainLayout() {
  const { accessToken, user } = useAuthStore();

  if (!accessToken) return <Navigate to="/login" replace />;
  if (user?.role === 'candidate') return <Navigate to="/login" replace />;

  return (
    <LayoutShellProvider>
      <div
        style={{
          display: 'flex',
          height: '100dvh',
          maxHeight: '100dvh',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #FFB27A 0%, #F45D22 100%)',
          minWidth: 0,
        }}
      >
        <Sidebar />
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            minWidth: 0,
            minHeight: 0,
          }}
        >
          <Outlet />
        </div>
      </div>
    </LayoutShellProvider>
  );
}
