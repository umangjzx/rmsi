import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { useThemeStore } from "@/stores/themeStore";
import AppLayout from "@/components/layout/AppLayout";
import Landing from "@/pages/Landing";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import ResetPassword from "@/pages/auth/ResetPassword";
import Dashboard from "@/pages/Dashboard";
import MeetingList from "@/pages/meetings/MeetingList";
import CreateMeeting from "@/pages/meetings/CreateMeeting";
import MeetingDetail from "@/pages/meetings/MeetingDetail";
import LiveMonitor from "@/pages/monitoring/LiveMonitor";
import IncidentList from "@/pages/incidents/IncidentList";
import IncidentDetail from "@/pages/incidents/IncidentDetail";
import MeetingSummary from "@/pages/summaries/MeetingSummary";
import Reports from "@/pages/reports/Reports";
import UserManagement from "@/pages/admin/UserManagement";
import OrgSettings from "@/pages/admin/OrgSettings";
import AuditLogs from "@/pages/compliance/AuditLogs";
import Profile from "@/pages/profile/Profile";
import NotificationCenter from "@/pages/notifications/NotificationCenter";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  const { fetchUser, isAuthenticated } = useAuthStore();
  const { setTheme } = useThemeStore();
  const location = useLocation();

  useEffect(() => {
    const theme = localStorage.getItem("theme") as "light" | "dark" | null;
    if (theme) setTheme(theme);
    else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      setTheme("dark");
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) fetchUser();
  }, []);

  const isLanding = location.pathname === "/";
  const isAuthPage = ["/login", "/register", "/forgot-password", "/reset-password"].includes(location.pathname);

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AppLayout><Dashboard /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/meetings"
        element={
          <ProtectedRoute>
            <AppLayout><MeetingList /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/meetings/new"
        element={
          <ProtectedRoute>
            <AppLayout><CreateMeeting /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/meetings/:id"
        element={
          <ProtectedRoute>
            <AppLayout><MeetingDetail /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/monitor/:id"
        element={
          <ProtectedRoute>
            <AppLayout><LiveMonitor /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/incidents"
        element={
          <ProtectedRoute>
            <AppLayout><IncidentList /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/incidents/:id"
        element={
          <ProtectedRoute>
            <AppLayout><IncidentDetail /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/meetings/:id/summary"
        element={
          <ProtectedRoute>
            <AppLayout><MeetingSummary /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <AppLayout><Reports /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute>
            <AppLayout><UserManagement /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <ProtectedRoute>
            <AppLayout><OrgSettings /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/compliance/audit-logs"
        element={
          <ProtectedRoute>
            <AppLayout><AuditLogs /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <AppLayout><Profile /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <AppLayout><NotificationCenter /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
