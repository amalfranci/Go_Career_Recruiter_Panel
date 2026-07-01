import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./Layout.jsx";
import AuthLayout from "./layouts/AuthLayout.jsx";
import PageLoader from "./components/page-loader.jsx";

import Login from "./pages/Login.jsx";
import Otp from "./pages/Otp.jsx";
import Invite from "./pages/Invite.jsx";

import Dashboard from "./pages/Dashboard.jsx";
import Jobs from "./pages/Jobs.jsx";
import Offers from "./pages/Offers.jsx";
import Messages from "./pages/Messages.jsx";
import Schedule from "./pages/Schedule.jsx";
import Settings from "./pages/Settings.jsx";
import Support from "./pages/Support.jsx";
import Subscription from "./pages/Subscription.jsx";
import Referral from "./pages/Referral.jsx";
import NotFound from "./pages/NotFound.jsx";
import CandidateTestLogin from "./features/candidate-chat-test/pages/CandidateTestLogin.jsx";
import CandidateTestLayout from "./features/candidate-chat-test/layouts/CandidateTestLayout.jsx";
import CandidateTestChats from "./features/candidate-chat-test/pages/CandidateTestChats.jsx";
import CandidateSupportTest from "./features/candidate-chat-test/pages/CandidateSupportTest.jsx";

const Register = lazy(() => import("./features/auth/pages/Register.jsx"));
const RecruiterVerification = lazy(() => import("./features/auth/pages/RecruiterVerification.jsx"));
const CandidateList = lazy(() => import("./features/candidates/pages/CandidateList.jsx"));
const KanbanManage = lazy(() => import("./features/jobs/pages/KanbanManage.jsx"));
const JobList = lazy(() => import("./features/jobs/pages/JobList.jsx"));
const OfferLetterList = lazy(() => import("./features/offers/pages/OfferLetterList.jsx"));
const CreateOfferLetter = lazy(() => import("./features/offers/pages/CreateOfferLetter.jsx"));
const OfferLetterDetail = lazy(() => import("./features/offers/pages/OfferLetterDetail.jsx"));
const EditOfferLetter = lazy(() => import("./features/offers/pages/EditOfferLetter.jsx"));

function Lazy({ children }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

export default function App() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Lazy><Register /></Lazy>} />
        <Route path="/otp" element={<Otp />} />
        <Route path="/invite" element={<Invite />} />
      </Route>

      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="dashboard" element={<Navigate to="/" replace />} />

        <Route path="jobs" element={<Jobs />} />
        <Route path="jobs/manage" element={<Lazy><JobList /></Lazy>} />
        <Route path="kanbans" element={<Lazy><KanbanManage /></Lazy>} />
        <Route path="candidates" element={<Lazy><CandidateList /></Lazy>} />

        <Route path="offers" element={<Offers />} />
        <Route path="offers/manage" element={<Lazy><OfferLetterList /></Lazy>} />
        <Route path="offers/create" element={<Lazy><CreateOfferLetter /></Lazy>} />
        <Route path="offers/:id" element={<Lazy><OfferLetterDetail /></Lazy>} />
        <Route path="offers/:id/edit" element={<Lazy><EditOfferLetter /></Lazy>} />


        <Route path="messages" element={<Messages />} />
        <Route path="schedule" element={<Schedule />} />
        <Route path="settings" element={<Settings />} />
        <Route path="subscription" element={<Subscription />} />
        <Route path="referrals" element={<Referral />} />
        <Route path="support" element={<Support />} />

        <Route path="verification" element={<Lazy><RecruiterVerification /></Lazy>} />

        <Route path="404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Route>

      <Route path="/candidate-test">
        <Route index element={<Navigate to="/candidate-test/login" replace />} />
        <Route path="login" element={<CandidateTestLogin />} />
        <Route path="chats" element={<CandidateTestLayout />}>
          <Route index element={<CandidateTestChats />} />
        </Route>
        <Route path="support" element={<CandidateTestLayout />}>
          <Route index element={<CandidateSupportTest />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
