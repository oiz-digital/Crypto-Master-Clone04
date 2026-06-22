import { type ComponentType } from "react";
import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import ForgotPasswordPage from "@/pages/forgot-password";
import ResetPasswordPage from "@/pages/reset-password";
import DashboardPage from "@/pages/dashboard";
import MarketPage from "@/pages/market";
import MarketDetailPage from "@/pages/market-detail";
import TradePage from "@/pages/trade";
import FuturesPage from "@/pages/futures";
import EarnPage from "@/pages/earn";
import WalletPage from "@/pages/wallet";
import NotificationsPage from "@/pages/notifications";
import ProfilePage from "@/pages/profile";
import AnnouncementsPage from "@/pages/announcements";
import AdminDashboardPage from "@/pages/admin/dashboard";
import AdminUsersPage from "@/pages/admin/users";
import AdminHealthPage from "@/pages/admin/health";
import AdminQueuesPage from "@/pages/admin/queues";
import AdminLogsPage from "@/pages/admin/logs";
import AdminAnnouncementsPage from "@/pages/admin/announcements";
import AdminSettingsPage from "@/pages/admin/settings";
import AdminWalletsPage from "@/pages/admin/wallets";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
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
  return <Component />;
}

function AdminRoute({ component: Component }: { component: ComponentType }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [location] = useLocation();
  if (isLoading) return <Spinner />;
  if (!isAuthenticated) return <Redirect to={`/login?next=${encodeURIComponent(location)}`} />;
  if (user?.role !== "admin") return <Redirect to="/dashboard" />;
  return <Component />;
}

function PublicOnlyRoute({ component: Component }: { component: ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return null;
  if (isAuthenticated) return <Redirect to="/dashboard" />;
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/login">
        <PublicOnlyRoute component={LoginPage} />
      </Route>
      <Route path="/register">
        <PublicOnlyRoute component={RegisterPage} />
      </Route>
      <Route path="/forgot-password">
        <PublicOnlyRoute component={ForgotPasswordPage} />
      </Route>
      <Route path="/reset-password">
        <ResetPasswordPage />
      </Route>
      {/* Exchange pages */}
      <Route path="/trade/:symbol" component={TradePage} />
      <Route path="/trade" component={() => <Redirect to="/trade/BTCUSDT" />} />
      <Route path="/futures" component={FuturesPage} />
      <Route path="/earn" component={EarnPage} />
      <Route path="/market/:symbol">
        <MarketDetailPage />
      </Route>
      <Route path="/market">
        <MarketPage />
      </Route>
      <Route path="/announcements">
        <AnnouncementsPage />
      </Route>
      {/* Protected user pages */}
      <Route path="/dashboard">
        <ProtectedRoute component={DashboardPage} />
      </Route>
      <Route path="/wallet">
        <ProtectedRoute component={WalletPage} />
      </Route>
      <Route path="/notifications">
        <ProtectedRoute component={NotificationsPage} />
      </Route>
      <Route path="/profile">
        <ProtectedRoute component={ProfilePage} />
      </Route>
      {/* Admin pages */}
      <Route path="/admin">
        <AdminRoute component={AdminDashboardPage} />
      </Route>
      <Route path="/admin/dashboard">
        <AdminRoute component={AdminDashboardPage} />
      </Route>
      <Route path="/admin/users">
        <AdminRoute component={AdminUsersPage} />
      </Route>
      <Route path="/admin/wallets">
        <AdminRoute component={AdminWalletsPage} />
      </Route>
      <Route path="/admin/health">
        <AdminRoute component={AdminHealthPage} />
      </Route>
      <Route path="/admin/queues">
        <AdminRoute component={AdminQueuesPage} />
      </Route>
      <Route path="/admin/logs">
        <AdminRoute component={AdminLogsPage} />
      </Route>
      <Route path="/admin/announcements">
        <AdminRoute component={AdminAnnouncementsPage} />
      </Route>
      <Route path="/admin/settings">
        <AdminRoute component={AdminSettingsPage} />
      </Route>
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
