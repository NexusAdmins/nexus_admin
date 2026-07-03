import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import AdminLayout from "./layouts/AdminLayout";
import OperatorLayout from "./layouts/OperatorLayout";
import { AuthProvider } from "./state/auth";

const BannersPage = lazy(() => import("./pages/BannersPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const GamesPage = lazy(() => import("./pages/GamesPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage"));
const PromoCodesPage = lazy(() => import("./pages/PromoCodesPage"));
const OperatorAnalyticsPage = lazy(() => import("./pages/OperatorAnalyticsPage"));
const OperatorColorXPage = lazy(() => import("./pages/OperatorColorXPage"));
const OperatorOverviewPage = lazy(() => import("./pages/OperatorOverviewPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const SupportPage = lazy(() => import("./pages/SupportPage"));
const UsersPage = lazy(() => import("./pages/UsersPage"));
const WalletOpsPage = lazy(() => import("./pages/WalletOpsPage"));

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-nexus-bg px-4 text-sm text-white/60">
      Loading console...
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Navigate to="/control" replace />} />
          <Route element={<OperatorLayout />}>
            <Route path="/operator" element={<OperatorOverviewPage />} />
            <Route path="/operator/colorx" element={<OperatorColorXPage />} />
            <Route path="/operator/analytics" element={<OperatorAnalyticsPage />} />
          </Route>
          <Route element={<AdminLayout />}>
            <Route path="/control" element={<DashboardPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/wallet" element={<WalletOpsPage />} />
            <Route path="/games" element={<GamesPage />} />
            <Route path="/banners" element={<BannersPage />} />
            <Route path="/promo-codes" element={<PromoCodesPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/control" replace />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}
