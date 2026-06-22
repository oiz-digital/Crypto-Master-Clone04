import { type ComponentType, lazy, Suspense } from "react";
import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";

/* ── Eager imports (landing + auth are critical path) ── */
import LandingPage from "@/pages/landing";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import ForgotPasswordPage from "@/pages/forgot-password";
import ResetPasswordPage from "@/pages/reset-password";

/* ── Lazy imports for all other pages ── */
const DashboardPage = lazy(() => import("@/pages/dashboard"));
const MarketPage = lazy(() => import("@/pages/market"));
const MarketDetailPage = lazy(() => import("@/pages/market-detail"));
const TradePage = lazy(() => import("@/pages/trade"));
const FuturesPage = lazy(() => import("@/pages/futures"));
const EarnPage = lazy(() => import("@/pages/earn"));
const WalletPage = lazy(() => import("@/pages/wallet"));
const NotificationsPage = lazy(() => import("@/pages/notifications"));
const ProfilePage = lazy(() => import("@/pages/profile"));
const AnnouncementsPage = lazy(() => import("@/pages/announcements"));
const SecurityPage = lazy(() => import("@/pages/security"));
const ReferralPage = lazy(() => import("@/pages/referral"));
const HistoryPage = lazy(() => import("@/pages/history"));
const SupportPage = lazy(() => import("@/pages/support"));
const DownloadsPage = lazy(() => import("@/pages/downloads"));
const HelpCenterPage = lazy(() => import("@/pages/help-center"));
const SettingsPage = lazy(() => import("@/pages/settings"));

/* ── Admin pages (lazy) ── */
const AdminDashboardPage = lazy(() => import("@/pages/admin/dashboard"));
const AdminUsersPage = lazy(() => import("@/pages/admin/users"));
const AdminHealthPage = lazy(() => import("@/pages/admin/health"));
const AdminQueuesPage = lazy(() => import("@/pages/admin/queues"));
const AdminLogsPage = lazy(() => import("@/pages/admin/logs"));
const AdminAnnouncementsPage = lazy(() => import("@/pages/admin/announcements"));
const AdminSettingsPage = lazy(() => import("@/pages/admin/settings"));
const AdminWalletsPage = lazy(() => import("@/pages/admin/wallets"));
const AdminMarketsPage = lazy(() => import("@/pages/admin/markets"));
const AdminOrdersPage = lazy(() => import("@/pages/admin/orders"));
const AdminTradesPage = lazy(() => import("@/pages/admin/trades"));
const AdminAnalyticsPage = lazy(() => import("@/pages/admin/analytics"));
const AdminCmsPage = lazy(() => import("@/pages/admin/cms"));
const AdminFeatureFlagsPage = lazy(() => import("@/pages/admin/feature-flags"));
const AdminFinancePage = lazy(() => import("@/pages/admin/finance"));
const AdminNotificationsPage = lazy(() => import("@/pages/admin/notifications"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
});

function Spinner() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-muted-foreground">Loading...</span>
      </div>
    </div>
  );
}

function ProtectedRoute({ component: Component }: { component: ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();
  const [location] = useLocation();
  if (isLoading) return <Spinner />;
  if (!isAuthenticated) return <Redirect to={`/login?next=${encodeURIComponent(location)}`} />;
  return (
    <Suspense fallback={<Spinner />}>
      <Component />
    </Suspense>
  );
}

function AdminRoute({ component: Component }: { component: ComponentType }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [location] = useLocation();
  if (isLoading) return <Spinner />;
  if (!isAuthenticated) return <Redirect to={`/login?next=${encodeURIComponent(location)}`} />;
  if (user?.role !== "admin") return <Redirect to="/dashboard" />;
  return (
    <Suspense fallback={<Spinner />}>
      <Component />
    </Suspense>
  );
}

function PublicOnlyRoute({ component: Component }: { component: ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return null;
  if (isAuthenticated) return <Redirect to="/dashboard" />;
  return <Component />;
}

function SuspenseRoute({ component: Component }: { component: ComponentType }) {
  return <Suspense fallback={<Spinner />}><Component /></Suspense>;
}

function Router() {
  return (
    <Switch>
      {/* ── Public ── */}
      <Route path="/" component={LandingPage} />
      <Route path="/login"><PublicOnlyRoute component={LoginPage} /></Route>
      <Route path="/register"><PublicOnlyRoute component={RegisterPage} /></Route>
      <Route path="/forgot-password"><PublicOnlyRoute component={ForgotPasswordPage} /></Route>
      <Route path="/reset-password"><ResetPasswordPage /></Route>

      {/* ── Market / Trading (public) ── */}
      <Route path="/trade/:symbol"><SuspenseRoute component={TradePage} /></Route>
      <Route path="/trade" component={() => <Redirect to="/trade/BTCUSDT" />} />
      <Route path="/futures"><SuspenseRoute component={FuturesPage} /></Route>
      <Route path="/earn"><SuspenseRoute component={EarnPage} /></Route>
      <Route path="/market/:symbol"><SuspenseRoute component={MarketDetailPage} /></Route>
      <Route path="/market"><SuspenseRoute component={MarketPage} /></Route>
      <Route path="/announcements"><SuspenseRoute component={AnnouncementsPage} /></Route>
      <Route path="/downloads"><SuspenseRoute component={DownloadsPage} /></Route>
      <Route path="/help-center"><SuspenseRoute component={HelpCenterPage} /></Route>

      {/* ── Protected user pages ── */}
      <Route path="/dashboard"><ProtectedRoute component={DashboardPage} /></Route>
      <Route path="/wallet"><ProtectedRoute component={WalletPage} /></Route>
      <Route path="/notifications"><ProtectedRoute component={NotificationsPage} /></Route>
      <Route path="/profile"><ProtectedRoute component={ProfilePage} /></Route>
      <Route path="/security"><ProtectedRoute component={SecurityPage} /></Route>
      <Route path="/referral"><ProtectedRoute component={ReferralPage} /></Route>
      <Route path="/history"><ProtectedRoute component={HistoryPage} /></Route>
      <Route path="/support"><ProtectedRoute component={SupportPage} /></Route>
      <Route path="/settings"><ProtectedRoute component={SettingsPage} /></Route>

      {/* ── Admin pages ── */}
      <Route path="/admin"><AdminRoute component={AdminDashboardPage} /></Route>
      <Route path="/admin/dashboard"><AdminRoute component={AdminDashboardPage} /></Route>
      <Route path="/admin/users"><AdminRoute component={AdminUsersPage} /></Route>
      <Route path="/admin/wallets"><AdminRoute component={AdminWalletsPage} /></Route>
      <Route path="/admin/markets"><AdminRoute component={AdminMarketsPage} /></Route>
      <Route path="/admin/orders"><AdminRoute component={AdminOrdersPage} /></Route>
      <Route path="/admin/trades"><AdminRoute component={AdminTradesPage} /></Route>
      <Route path="/admin/analytics"><AdminRoute component={AdminAnalyticsPage} /></Route>
      <Route path="/admin/finance"><AdminRoute component={AdminFinancePage} /></Route>
      <Route path="/admin/health"><AdminRoute component={AdminHealthPage} /></Route>
      <Route path="/admin/queues"><AdminRoute component={AdminQueuesPage} /></Route>
      <Route path="/admin/logs"><AdminRoute component={AdminLogsPage} /></Route>
      <Route path="/admin/announcements"><AdminRoute component={AdminAnnouncementsPage} /></Route>
      <Route path="/admin/notifications"><AdminRoute component={AdminNotificationsPage} /></Route>
      <Route path="/admin/cms"><AdminRoute component={AdminCmsPage} /></Route>
      <Route path="/admin/feature-flags"><AdminRoute component={AdminFeatureFlagsPage} /></Route>
      <Route path="/admin/settings"><AdminRoute component={AdminSettingsPage} /></Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
