import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { ShieldAlert, Mail, Lock, User, Building2 } from "lucide-react";
import toast from "react-hot-toast";

export default function Register() {
  const [form, setForm] = useState({ full_name: "", email: "", password: "", organisation_name: "" });
  const { register, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register(form);
      toast.success("Account created!");
      navigate("/dashboard");
    } catch (err: any) { toast.error(err.message); }
  };

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 p-4 dark:from-slate-950 dark:to-slate-900">
      <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary">
            <ShieldAlert className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold">Create Account</h1>
          <p className="mt-1 text-sm text-muted-foreground">Join RMSI Platform</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input icon={<User className="h-4 w-4" />} placeholder="Full Name" value={form.full_name} onChange={update("full_name")} />
          <Input icon={<Mail className="h-4 w-4" />} type="email" placeholder="Email" value={form.email} onChange={update("email")} />
          <Input icon={<Lock className="h-4 w-4" />} type="password" placeholder="Password (min 8 chars)" value={form.password} onChange={update("password")} />
          <Input icon={<Building2 className="h-4 w-4" />} placeholder="Organisation Name (optional)" value={form.organisation_name} onChange={update("organisation_name")} />
          <button disabled={isLoading} className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
            {isLoading ? "Creating..." : "Create Account"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm">
          Already have an account? <Link to="/login" className="text-primary hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

function Input({ icon, ...props }: { icon: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="relative">
      <span className="absolute left-3 top-3 text-muted-foreground">{icon}</span>
      <input {...props} className="w-full rounded-lg border bg-background py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" required />
    </div>
  );
}
