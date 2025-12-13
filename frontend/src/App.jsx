import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Homepage from './pages/Homepage';
import Dashboard from './pages/user/Dashboard';
import { QuizPage } from './pages/QuizPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { GroupPage } from './pages/GroupPage';
import { Profile } from './pages/user/Profile';
import { PortalPage } from './pages/PortalPage';
import { SignupPage } from './pages/SignupPage';
import { Simulation } from './pages/user/Simulation';
import Rewards from './pages/Rewards';
import Pricing from './pages/Pricing';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentCancel from './pages/PaymentCancel';
import { Privacy } from './pages/legal/Privacy';
import { Terms } from './pages/legal/Terms';
import { Security } from './pages/legal/Security';
import ProtectedRoute from './components/ProtectedRoute';
import InteractiveQuizzesCaseStudy from './pages/case-studies/InteractiveQuizzesCaseStudy';
import CollegeDiscoveryCaseStudy from './pages/case-studies/CollegeDiscoveryCaseStudy';
import RewardsSystemCaseStudy from './pages/case-studies/RewardsSystemCaseStudy';
import ProgressTrackingCaseStudy from './pages/case-studies/ProgressTrackingCaseStudy';
import RichResourcesCaseStudy from './pages/case-studies/RichResourcesCaseStudy';
import DailyStreaksCaseStudy from './pages/case-studies/DailyStreaksCaseStudy';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/portal" element={<PortalPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quiz"
          element={
            <ProtectedRoute>
              <QuizPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/resources"
          element={
            <ProtectedRoute>
              <ResourcesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/simulation"
          element={
            <ProtectedRoute>
              <Simulation />
            </ProtectedRoute>
          }
        />
        <Route
          path="/simulation/:simulationId"
          element={
            <ProtectedRoute>
              <Simulation />
            </ProtectedRoute>
          }
        />
        <Route
          path="/group"
          element={
            <ProtectedRoute>
              <GroupPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/rewards"
          element={
            <ProtectedRoute>
              <Rewards />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pricing"
          element={
            <ProtectedRoute>
              <Pricing />
            </ProtectedRoute>
          }
        />
        <Route
          path="/payment/success"
          element={
            <ProtectedRoute>
              <PaymentSuccess />
            </ProtectedRoute>
          }
        />
        <Route
          path="/payment/cancel"
          element={
            <ProtectedRoute>
              <PaymentCancel />
            </ProtectedRoute>
          }
        />
        <Route path="/legal/privacy" element={<Privacy />} />
        <Route path="/legal/terms" element={<Terms />} />
        <Route path="/legal/security" element={<Security />} />
        <Route path="/case-study/interactive-quizzes" element={<InteractiveQuizzesCaseStudy />} />
        <Route path="/case-study/college-discovery" element={<CollegeDiscoveryCaseStudy />} />
        <Route path="/case-study/rewards-system" element={<RewardsSystemCaseStudy />} />
        <Route path="/case-study/progress-tracking" element={<ProgressTrackingCaseStudy />} />
        <Route path="/case-study/rich-resources" element={<RichResourcesCaseStudy />} />
        <Route path="/case-study/daily-streaks" element={<DailyStreaksCaseStudy />} />
      </Routes>
    </Router>
  );
}

export default App;
