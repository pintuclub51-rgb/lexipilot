import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";

import FirmDashboard from "./pages/FirmDashboard";
import NotFound from "./pages/NotFound";
import ClientsPage from "./pages/ClientsPage";
import CasesPage from "./pages/CasesPage";
import GSTPage from "./pages/GSTPage";
import DocumentsPage from "./pages/DocumentsPage";
import BillingPage from "./pages/BillingPage";
import AdminPage from "./pages/AdminPage";
import NotificationsPage from "./pages/NotificationsPage";
import AIAssistantPage from "./pages/AIAssistantPage";
import SettingsPage from "./pages/SettingsPage";
import AuthPage from "./pages/AuthPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import HearingsPage from "./pages/HearingsPage";
import TasksPage from "./pages/TasksPage";
import CalendarPage from "./pages/CalendarPage";
import AccountingAutomation from "./pages/AccountingAutomation";

// Super Admin Pages
import SuperAdminDashboard from "./pages/super-admin/SuperAdminDashboard";
import Tenants from "./pages/super-admin/Tenants";
import UsersPage from "./pages/super-admin/Users";
import Revenue from "./pages/super-admin/Revenue";
import Subscriptions from "./pages/super-admin/Subscriptions";
import SystemSettings from "./pages/super-admin/Settings";

// Client Pages
import ClientDashboard from "./pages/client/ClientDashboard";
import ClientCases from "./pages/client/ClientCases";
import ClientDocuments from "./pages/client/ClientDocuments";
import ClientHearings from "./pages/client/ClientHearings";
import ClientNotifications from "./pages/client/Notifications";
import LandingPage from "./pages/LandingPage";

const queryClient = new QueryClient();

const AppRoutes = () => {
  const { role, loading } = useAuth();

  if (loading) return null;

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/login" element={<AuthPage initialMode="login" />} />
      <Route path="/signup" element={<AuthPage initialMode="signup" />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Super Admin Routes */}
      <Route path="/super-admin/dashboard" element={<ProtectedRoute requiredRole="super_admin"><SuperAdminDashboard /></ProtectedRoute>} />
      <Route path="/super-admin/tenants" element={<ProtectedRoute requiredRole="super_admin"><Tenants /></ProtectedRoute>} />
      <Route path="/super-admin/users" element={<ProtectedRoute requiredRole="super_admin"><UsersPage /></ProtectedRoute>} />
      <Route path="/super-admin/revenue" element={<ProtectedRoute requiredRole="super_admin"><Revenue /></ProtectedRoute>} />
      <Route path="/super-admin/subscriptions" element={<ProtectedRoute requiredRole="super_admin"><Subscriptions /></ProtectedRoute>} />
      <Route path="/super-admin/settings" element={<ProtectedRoute requiredRole="super_admin"><SystemSettings /></ProtectedRoute>} />

      {/* Client Routes */}
      <Route path="/client-portal" element={<ProtectedRoute requiredRole="client"><ClientDashboard /></ProtectedRoute>} />
      <Route path="/client-portal/cases" element={<ProtectedRoute requiredRole="client"><ClientCases /></ProtectedRoute>} />
      <Route path="/client-portal/documents" element={<ProtectedRoute requiredRole="client"><ClientDocuments /></ProtectedRoute>} />
      <Route path="/client-portal/hearings" element={<ProtectedRoute requiredRole="client"><ClientHearings /></ProtectedRoute>} />
      <Route path="/client-portal/notifications" element={<ProtectedRoute requiredRole="client"><ClientNotifications /></ProtectedRoute>} />

      {/* Firm (Admin/Staff) Routes */}
      <Route path="/dashboard" element={<ProtectedRoute requiredRole={["admin", "staff"]}><FirmDashboard /></ProtectedRoute>} />
      <Route path="/clients" element={<ProtectedRoute requiredRole={["admin", "staff"]}><ClientsPage /></ProtectedRoute>} />
      <Route path="/cases" element={<ProtectedRoute requiredRole={["admin", "staff"]}><CasesPage /></ProtectedRoute>} />
      <Route path="/gst" element={<ProtectedRoute requiredRole={["admin", "staff"]}><GSTPage /></ProtectedRoute>} />
      <Route path="/documents" element={<ProtectedRoute requiredRole={["admin", "staff"]}><DocumentsPage /></ProtectedRoute>} />
      <Route path="/hearings" element={<ProtectedRoute requiredRole={["admin", "staff"]}><HearingsPage /></ProtectedRoute>} />
      <Route path="/tasks" element={<ProtectedRoute requiredRole={["admin", "staff"]}><TasksPage /></ProtectedRoute>} />
      <Route path="/calendar" element={<ProtectedRoute requiredRole={["admin", "staff"]}><CalendarPage /></ProtectedRoute>} />
      <Route path="/billing" element={<ProtectedRoute requiredRole={["admin", "staff"]}><BillingPage /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute requiredRole={["admin", "staff"]}><AdminPage /></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute requiredRole={["admin", "staff"]}><NotificationsPage /></ProtectedRoute>} />
      <Route path="/ai-assistant" element={<ProtectedRoute requiredRole={["admin", "staff"]}><AIAssistantPage /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute requiredRole={["admin", "staff"]}><SettingsPage /></ProtectedRoute>} />
      <Route path="/accounting" element={<ProtectedRoute requiredRole={["admin", "staff"]}><AccountingAutomation /></ProtectedRoute>} />

      {/* Catch-all Fallback */}
      <Route path="*" element={<LandingPage />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
