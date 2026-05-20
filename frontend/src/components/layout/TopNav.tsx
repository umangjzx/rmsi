import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { useThemeStore } from "@/stores/themeStore";
import { cn } from "@/lib/utils";
import {
  Menu, X, Bell, Search, Sun, Moon, LogOut, User, ShieldAlert, Settings,
} from "lucide-react";

export default function TopNav({ onToggleSidebar }: { onToggleSidebar?: () => void }) {
  const { user, logout } = useAuthStore();
  const { theme, toggle } = useThemeStore();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-full items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-4">
          <button className="lg:hidden" onClick={onToggleSidebar}>
            <Menu className="h-5 w-5" />
          </button>
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <ShieldAlert className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="hidden text-lg font-bold sm:inline-block">RMSI</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <button
            onClick={toggle}
            className="rounded-lg p-2 hover:bg-accent"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative rounded-lg p-2 hover:bg-accent"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                3
              </span>
            </button>
            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-80 rounded-lg border bg-card p-4 shadow-lg">
                <p className="mb-2 text-xs font-semibold text-muted-foreground">NOTIFICATIONS</p>
                <div className="space-y-2">
                  <div className="rounded-md bg-red-50 p-2 dark:bg-red-950/30">
                    <p className="text-xs font-medium text-red-700 dark:text-red-400">CRITICAL Alert</p>
                    <p className="text-[11px] text-red-600 dark:text-red-300">Sexual harassment detected in Q3 Review</p>
                  </div>
                  <div className="rounded-md bg-orange-50 p-2 dark:bg-orange-950/30">
                    <p className="text-xs font-medium text-orange-700 dark:text-orange-400">HIGH Alert</p>
                    <p className="text-[11px] text-orange-600 dark:text-orange-300">Location extraction attempt detected</p>
                  </div>
                  <div className="rounded-md bg-blue-50 p-2 dark:bg-blue-950/30">
                    <p className="text-xs font-medium text-blue-700 dark:text-blue-400">System</p>
                    <p className="text-[11px] text-blue-600 dark:text-blue-300">Meeting summary generated</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User menu */}
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-accent"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                <span className="text-xs font-semibold text-primary">
                  {user?.full_name?.charAt(0) || "U"}
                </span>
              </div>
              <span className="hidden text-sm font-medium md:inline-block">
                {user?.full_name || "User"}
              </span>
            </button>
            {showMenu && (
              <div className="absolute right-0 top-full mt-2 w-48 rounded-lg border bg-card py-1 shadow-lg">
                <div className="border-b px-4 py-2">
                  <p className="text-sm font-medium">{user?.full_name}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
                <button
                  onClick={() => { navigate("/profile"); setShowMenu(false); }}
                  className="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-accent"
                >
                  <User className="h-4 w-4" /> Profile
                </button>
                <button
                  onClick={() => { navigate("/admin/settings"); setShowMenu(false); }}
                  className="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-accent"
                >
                  <Settings className="h-4 w-4" /> Settings
                </button>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-accent"
                >
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
