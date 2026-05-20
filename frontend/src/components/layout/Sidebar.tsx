import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/authStore";
import {
  LayoutDashboard, Video, AlertTriangle, FileText,
  BarChart3, Users, Settings, Shield, User, ShieldAlert, Activity, Bell,
} from "lucide-react";

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/meetings", icon: Video, label: "Meetings" },
  { to: "/incidents", icon: AlertTriangle, label: "Incidents" },
  { to: "/notifications", icon: Bell, label: "Notifications" },
  { to: "/reports", icon: BarChart3, label: "Reports" },
];

const adminItems = [
  { to: "/admin/users", icon: Users, label: "Users", roles: ["super_admin", "org_admin"] },
  { to: "/admin/settings", icon: Settings, label: "Settings", roles: ["super_admin", "org_admin"] },
  { to: "/compliance/audit-logs", icon: Shield, label: "Audit Logs", roles: ["super_admin", "org_admin", "compliance_officer"] },
  { to: "/profile", icon: User, label: "Profile" },
];

export default function Sidebar() {
  const { user } = useAuthStore();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r bg-card pt-16 hidden lg:block">
      <nav className="flex flex-col gap-1 p-4">
        <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Main Menu
        </p>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                "hover:bg-accent hover:text-accent-foreground",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground"
              )
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}

        <p className="mb-2 mt-4 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Administration
        </p>
        {adminItems.map((item) => {
          if (item.roles && user && !item.roles.includes(user.role)) return null;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                  "hover:bg-accent hover:text-accent-foreground",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground"
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 border-t p-4">
        <div className="flex items-center gap-3 rounded-lg bg-accent/50 px-3 py-3">
          <ShieldAlert className="h-5 w-5 text-primary" />
          <div>
            <p className="text-xs font-medium">RMSI Platform</p>
            <p className="text-[10px] text-muted-foreground">v1.0.0 Enterprise</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
