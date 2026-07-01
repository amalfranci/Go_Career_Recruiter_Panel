import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout.jsx';
import AuthLayout from '../layouts/AuthLayout.jsx';

import Login from '../../features/auth/pages/Login.jsx';
import Register from '../../features/auth/pages/Register.jsx';
import Otp from '../../features/auth/pages/Otp.jsx';
import InviteVerification from '../../features/auth/pages/InviteVerification.jsx';
import RecruiterVerification from '../../features/auth/pages/RecruiterVerification.jsx';
import Dashboard from '../../features/dashboard/pages/Dashboard.jsx';
import JobList from '../../features/jobs/pages/JobList.jsx';
import KanbanManage from '../../features/jobs/pages/KanbanManage.jsx';
import CandidateList from '../../features/candidates/pages/CandidateList.jsx';
import Messages from '../../features/messages/pages/Messages.jsx';
import Support from '../../features/support/pages/Support.jsx';
import Schedule from '../../features/schedule/pages/Schedule.jsx';
import Settings from '../../features/settings/pages/Settings.jsx';
import OfferLetterList from '../../features/offers/pages/OfferLetterList.jsx';
import CreateOfferLetter from '../../features/offers/pages/CreateOfferLetter.jsx';
import OfferLetterDetail from '../../features/offers/pages/OfferLetterDetail.jsx';
import EditOfferLetter from '../../features/offers/pages/EditOfferLetter.jsx';
import CandidateTestLogin from '../../features/candidate-chat-test/pages/CandidateTestLogin.jsx';
import CandidateTestLayout from '../../features/candidate-chat-test/layouts/CandidateTestLayout.jsx';
import CandidateTestChats from '../../features/candidate-chat-test/pages/CandidateTestChats.jsx';
import CandidateSupportTest from '../../features/candidate-chat-test/pages/CandidateSupportTest.jsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      { index: true, element: <Navigate to="/login" replace /> },
      { path: 'login', element: <Login /> },
      { path: 'signup', element: <Register /> },
      { path: 'otp', element: <Otp /> },
      { path: 'invite', element: <InviteVerification /> },
    ],
  },
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'verification', element: <RecruiterVerification /> },
      { path: 'jobs', element: <JobList /> },
      { path: 'kanbans', element: <KanbanManage /> },
      { path: 'candidates', element: <CandidateList /> },
      { path: 'messages', element: <Messages /> },
      { path: 'support', element: <Support /> },
      { path: 'schedule', element: <Schedule /> },
      { path: 'settings', element: <Settings /> },
      { path: 'offers', element: <OfferLetterList /> },
      { path: 'offers/create', element: <CreateOfferLetter /> },
      { path: 'offers/:id', element: <OfferLetterDetail /> },
      { path: 'offers/:id/edit', element: <EditOfferLetter /> },
    ],
  },
  {
    path: '/candidate-test',
    children: [
      { index: true, element: <Navigate to="/candidate-test/login" replace /> },
      { path: 'login', element: <CandidateTestLogin /> },
      {
        path: 'chats',
        element: <CandidateTestLayout />,
        children: [{ index: true, element: <CandidateTestChats /> }],
      },
      {
        path: 'support',
        element: <CandidateTestLayout />,
        children: [{ index: true, element: <CandidateSupportTest /> }],
      },
    ],
  },
]);

export default router;
