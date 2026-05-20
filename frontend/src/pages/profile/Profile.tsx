import { useState } from "react";
import { motion } from "framer-motion";
import { useAuthStore } from "@/stores/authStore";
import { useThemeStore } from "@/stores/themeStore";
import Card, { CardHeader, CardTitle } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { User, Lock, Bell, Sun, Moon, Save, Shield, Mail } from "lucide-react";
import toast from "react-hot-toast";

export default function Profile() {
  const { user, updateProfile, changePassword } = useAuthStore();
  const { theme, toggle } = useThemeStore();
  const [profileForm, setProfileForm] = useState({
    full_name: user?.full_name || "",
    email: user?.email || "",
  });
  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState({
    email: user?.notification_email ?? true,
    dashboard: user?.notification_dashboard ?? true,
  });

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(profileForm);
      toast.success("Profile updated");
    } catch (err: any) {
      toast.error(err.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      toast.error("Passwords do not match");
      return;
    }
    if (passwordForm.new_password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    setLoading(true);
    try {
      await changePassword(passwordForm.current_password, passwordForm.new_password);
      toast.success("Password changed");
      setPasswordForm({ current_password: "", new_password: "", confirm_password: "" });
    } catch (err: any) {
      toast.error(err.message || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  const roleLabels: Record<string, string> = {
    super_admin: "Super Admin",
    org_admin: "Organisation Admin",
    moderator: "Meeting Moderator",
    safeguarding_officer: "Safeguarding Officer",
    compliance_officer: "Compliance Officer",
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">Profile & Preferences</h1>
        <p className="text-sm text-muted-foreground">Manage your account settings and preferences</p>
      </motion.div>

      {/* Profile Header */}
      <Card>
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <span className="text-2xl font-bold text-primary">{user?.full_name?.charAt(0) || "U"}</span>
          </div>
          <div>
            <h2 className="text-xl font-bold">{user?.full_name}</h2>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
            <div className="mt-1 flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                <Shield className="mr-1 h-3 w-3" /> {roleLabels[user?.role || ""] || user?.role}
              </span>
              {user?.is_active && (
                <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-400">
                  Active
                </span>
              )}
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Edit Profile */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><User className="h-5 w-5" /> Profile Information</CardTitle></CardHeader>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <Input label="Full Name" value={profileForm.full_name} onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })} />
            <Input label="Email" type="email" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} />
            <Button type="submit" loading={loading}><Save className="h-4 w-4" /> Save Changes</Button>
          </form>
        </Card>

        {/* Change Password */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Lock className="h-5 w-5" /> Change Password</CardTitle></CardHeader>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <Input label="Current Password" type="password" value={passwordForm.current_password} onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })} required />
            <Input label="New Password" type="password" value={passwordForm.new_password} onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })} required />
            <Input label="Confirm New Password" type="password" value={passwordForm.confirm_password} onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })} required />
            <Button type="submit" loading={loading}><Lock className="h-4 w-4" /> Change Password</Button>
          </form>
        </Card>

        {/* Notification Preferences */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5" /> Notifications</CardTitle></CardHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="flex items-center gap-3"><Mail className="h-4 w-4 text-muted-foreground" /><div><p className="text-sm font-medium">Email Notifications</p><p className="text-xs text-muted-foreground">Receive incident alerts via email</p></div></div>
              <button onClick={() => setNotifications({ ...notifications, email: !notifications.email })} className={`relative h-6 w-11 rounded-full transition-colors ${notifications.email ? "bg-primary" : "bg-muted"}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${notifications.email ? "left-[22px]" : "left-0.5"}`} />
              </button>
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="flex items-center gap-3"><Bell className="h-4 w-4 text-muted-foreground" /><div><p className="text-sm font-medium">Dashboard Notifications</p><p className="text-xs text-muted-foreground">Show real-time alerts on dashboard</p></div></div>
              <button onClick={() => setNotifications({ ...notifications, dashboard: !notifications.dashboard })} className={`relative h-6 w-11 rounded-full transition-colors ${notifications.dashboard ? "bg-primary" : "bg-muted"}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${notifications.dashboard ? "left-[22px]" : "left-0.5"}`} />
              </button>
            </div>
          </div>
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2">{theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />} Appearance</CardTitle></CardHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div><p className="text-sm font-medium">Dark Mode</p><p className="text-xs text-muted-foreground">Toggle between light and dark theme</p></div>
              <button onClick={toggle} className={`relative h-6 w-11 rounded-full transition-colors ${theme === "dark" ? "bg-primary" : "bg-muted"}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${theme === "dark" ? "left-[22px]" : "left-0.5"}`} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => { if (theme === "dark") toggle(); }} className={`rounded-lg border p-4 text-center transition-all ${theme === "light" ? "border-primary ring-2 ring-primary/20" : "hover:bg-accent"}`}>
                <Sun className="mx-auto h-6 w-6 mb-2" /><p className="text-sm font-medium">Light</p>
              </button>
              <button onClick={() => { if (theme === "light") toggle(); }} className={`rounded-lg border p-4 text-center transition-all ${theme === "dark" ? "border-primary ring-2 ring-primary/20" : "hover:bg-accent"}`}>
                <Moon className="mx-auto h-6 w-6 mb-2" /><p className="text-sm font-medium">Dark</p>
              </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
