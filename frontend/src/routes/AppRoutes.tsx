import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { authAPI } from '../services/api';

// Public pages
import LandingPage from '../pages/LandingPage';
import SignInPage from '../pages/SignInPage';
import ForgotPasswordPage from '../pages/ForgotPasswordPage';
import ResetPasswordPage from '../pages/ResetPasswordPage';

// Signup wizard
import RoleSelectionPage from '../pages/signup/RoleSelectionPage';
import AccountPage from '../pages/signup/AccountPage';
import DetailsPage from '../pages/signup/DetailsPage';
import DocumentsPage from '../pages/signup/DocumentsPage';
import SuccessPage from '../pages/signup/SuccessPage';



// Admin
import AdminLayout from '../layouts/AdminLayout';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminApprovalsPage from '../pages/admin/AdminApprovalsPage';
import AdminUsersPage from '../pages/admin/AdminUsersPage';

// Receiver
import ReceiverLayout from '../layouts/ReceiverLayout';
import ReceiverDashboardPage from '../pages/receiver/ReceiverDashboardPage';
import BrowseFoodPage from '../pages/receiver/BrowseFoodPage';
import MyRequestsPage from '../pages/receiver/MyRequestsPage';
import ReceiverProfilePage from '../pages/receiver/ReceiverProfilePage';

// Donor
import DonorLayout from '../layouts/DonorLayout';
import DonorDashboardPage from '../pages/donor/DonorDashboardPage';
import PostDonationPage from '../pages/donor/PostDonationPage';
import MyDonationsPage from '../pages/donor/MyDonationsPage';
import DonorImpactPage from '../pages/donor/DonorImpactPage';
import DonorProfilePage from '../pages/donor/DonorProfilePage';

// Volunteer
import VolunteerLayout from '../layouts/VolunteerLayout';
import VolunteerDashboardPage from '../pages/volunteer/VolunteerDashboardPage';
import AvailableTasksPage from '../pages/volunteer/AvailableTasksPage';
import MyDeliveriesPage from '../pages/volunteer/MyDeliveriesPage';
import VolunteerProfilePage from '../pages/volunteer/VolunteerProfilePage';

// ─── Route Guards ─────────────────────────────────────────────────────────────


  /** Only allow ADMIN role */
const RequireAdmin: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const user = authAPI.getCurrentUser();
  if (!authAPI.isAuthenticated()) return <Navigate to="/signin" replace />;
  if (user?.role !== 'ADMIN') return <Navigate to="/" replace />;
  return <>{children}</>;
};

/** Only allow RECEIVER role */
const RequireReceiver: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const user = authAPI.getCurrentUser();
  if (!authAPI.isAuthenticated()) return <Navigate to="/signin" replace />;
  if (user?.role !== 'RECEIVER') return <Navigate to="/" replace />;
  return <>{children}</>;
};

/** Only allow DONOR role */
const RequireDonor: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const user = authAPI.getCurrentUser();
  if (!authAPI.isAuthenticated()) return <Navigate to="/signin" replace />;
  if (user?.role !== 'DONOR') return <Navigate to="/" replace />;
  return <>{children}</>;
};

/** Only allow VOLUNTEER role */
const RequireVolunteer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const user = authAPI.getCurrentUser();
  if (!authAPI.isAuthenticated()) return <Navigate to="/signin" replace />;
  if (user?.role !== 'VOLUNTEER') return <Navigate to="/" replace />;
  return <>{children}</>;
};

// ─────────────────────────────────────────────────────────────────────────────

const AppRoutes: React.FC = () => (
  <Routes>
    {/* ── Public ─────────────────────────────────────── */}
    <Route path="/" element={<LandingPage />} />
    <Route path="/signin" element={<SignInPage />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

    {/* ── Signup wizard ──────────────────────────────── */}
    <Route path="/signup" element={<RoleSelectionPage />} />
    <Route path="/signup/account" element={<AccountPage />} />
    <Route path="/signup/details" element={<DetailsPage />} />
    <Route path="/signup/documents" element={<DocumentsPage />} />
    <Route path="/signup/success" element={<SuccessPage />} />

    {/* ── Admin (sidebar layout, ADMIN role only) ────── */}
    <Route path="/admin" element={
      <RequireAdmin><AdminLayout /></RequireAdmin>
    }>
      <Route index element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="dashboard" element={<AdminDashboardPage />} />
      <Route path="approvals" element={<AdminApprovalsPage />} />
      <Route path="users" element={<AdminUsersPage />} />
    </Route>

    {/* ── Donor ──────────────────────────────────────── */}
    <Route path="/donor" element={
      <RequireDonor><DonorLayout /></RequireDonor>
    }>
      <Route index element={<Navigate to="/donor/dashboard" replace />} />
      <Route path="dashboard" element={<DonorDashboardPage />} />
      <Route path="post" element={<PostDonationPage />} />
      <Route path="donations" element={<MyDonationsPage />} />
      <Route path="impact" element={<DonorImpactPage />} />
      <Route path="profile" element={<DonorProfilePage />} />
    </Route>

    {/* ── Receiver ─────────────────────────────────────── */}
    <Route path="/receiver" element={
      <RequireReceiver><ReceiverLayout /></RequireReceiver>
    }>
      <Route index element={<Navigate to="/receiver/dashboard" replace />} />
      <Route path="dashboard" element={<ReceiverDashboardPage />} />
      <Route path="browse"    element={<BrowseFoodPage />} />
      <Route path="requests"  element={<MyRequestsPage />} />
      <Route path="profile"   element={<ReceiverProfilePage />} />
    </Route>

    {/* ── Volunteer ─────────────────────────────────────── */}
    <Route path="/volunteer" element={
      <RequireVolunteer><VolunteerLayout /></RequireVolunteer>
    }>
      <Route index element={<Navigate to="/volunteer/dashboard" replace />} />
      <Route path="dashboard"  element={<VolunteerDashboardPage />} />
      <Route path="tasks"      element={<AvailableTasksPage />} />
      <Route path="deliveries" element={<MyDeliveriesPage />} />
      <Route path="profile"    element={<VolunteerProfilePage />} />
    </Route>

    {/* ── Fallback ───────────────────────────────────── */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default AppRoutes;
