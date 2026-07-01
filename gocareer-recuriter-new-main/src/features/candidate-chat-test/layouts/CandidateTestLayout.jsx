import { Navigate, Outlet } from 'react-router-dom';
import { useCandidateTestAuthStore } from '../store/candidateTestAuth.store.js';
import '../styles/candidate-test.css';

export default function CandidateTestLayout() {
  const { accessToken } = useCandidateTestAuthStore();

  if (!accessToken) return <Navigate to="/candidate-test/login" replace />;

  return (
    <div className="candidate-test-root">
      <div className="candidate-test-banner">
        Temporary candidate test area — recruiter job chat and Help &amp; Support tickets. Remove when mobile app ships.
      </div>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Outlet />
      </div>
    </div>
  );
}
