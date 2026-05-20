import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldAlert, Zap, Users, BarChart3, Activity, Globe, ChevronRight, Check, Mail, Phone, MapPin } from "lucide-react";

const features = [
  { icon: ShieldAlert, title: "Real-Time Safety Monitoring", desc: "AI-powered detection of harmful language, grooming patterns, and inappropriate content in live meetings." },
  { icon: Zap, title: "Instant Alerts", desc: "Critical incidents trigger immediate alerts to safeguarding officers via dashboard and email within 60 seconds." },
  { icon: Activity, title: "Multi-Model AI Pipeline", desc: "Combines Faster-Whisper transcription, DistilBERT classification, and Llama 3.1 contextual analysis." },
  { icon: Users, title: "Role-Based Access", desc: "Five distinct user roles with granular permissions: Super Admin, Org Admin, Moderator, Safeguarding Officer, Compliance Officer." },
  { icon: BarChart3, title: "Advanced Analytics", desc: "Comprehensive dashboards with incident trends, severity distributions, and false positive analysis." },
  { icon: Globe, title: "Enterprise Ready", desc: "Built for scale with audit logging, compliance reporting, PDF exports, and WCAG 2.1 AA accessibility." },
];

const testimonials = [
  { name: "Dr. Sarah Chen", role: "Head of Safeguarding, EduSafe", quote: "RMSI has revolutionized how we protect students in online classrooms. The real-time detection is unmatched." },
  { name: "Mark Thompson", role: "CTO, SecureMeet Corp", quote: "The multi-model AI pipeline gives us confidence. False positives dropped 60% after switching to RMSI." },
  { name: "Lisa Patel", role: "Compliance Director, HealthBridge", quote: "Audit logs and compliance reporting made our regulatory audits effortless. A game-changer for healthcare." },
];

const pricing = [
  { name: "Starter", price: "$299", features: ["Up to 50 meetings/month", "Basic AI detection", "Email alerts", "Standard support", "1 organisation"] },
  { name: "Professional", price: "$799", popular: true, features: ["Unlimited meetings", "Full AI pipeline", "Real-time WebSocket monitoring", "Priority 24/7 support", "5 organisations", "Custom blocklists"] },
  { name: "Enterprise", price: "Custom", features: ["Everything in Professional", "Dedicated infrastructure", "Custom AI model training", "SLA guarantee", "Unlimited organisations", "SSO integration"] },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      {/* Nav */}
      <nav className="fixed top-0 z-50 w-full border-b bg-white/80 backdrop-blur dark:bg-slate-950/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600"><ShieldAlert className="h-5 w-5 text-white" /></div><span className="text-xl font-bold">RMSI</span></div>
          <div className="flex items-center gap-4"><Link to="/login" className="text-sm font-medium hover:text-blue-600">Sign In</Link><Link to="/register" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Get Started</Link></div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-20">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="rounded-full bg-blue-100 px-4 py-1.5 text-xs font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">AI-Powered Meeting Safety</span>
            <h1 className="mt-6 text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">Real-Time Meeting Safety & Intelligence Platform</h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-400">Monitor online meetings in real time. Detect harmful language, grooming patterns, and inappropriate content with enterprise-grade AI. Protect your community.</p>
            <div className="mt-8 flex justify-center gap-4">
              <Link to="/register" className="flex items-center gap-2 rounded-xl bg-blue-600 px-8 py-3 text-lg font-semibold text-white hover:bg-blue-700"><ShieldAlert className="h-5 w-5" /> Start Free Trial</Link>
              <Link to="/login" className="flex items-center gap-2 rounded-xl border px-8 py-3 text-lg font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"><Activity className="h-5 w-5" /> View Demo</Link>
            </div>
          </motion.div>
          <div className="mt-12 rounded-2xl border bg-gradient-to-br from-blue-50 to-slate-50 p-8 shadow-2xl dark:from-blue-950/30 dark:to-slate-900/50">
            <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1"><Check className="h-4 w-4 text-green-500" /> Real-time Transcription</span>
              <span className="flex items-center gap-1"><Check className="h-4 w-4 text-green-500" /> AI Severity Classification</span>
              <span className="flex items-center gap-1"><Check className="h-4 w-4 text-green-500" /> Instant Alerts & Email</span>
              <span className="flex items-center gap-1"><Check className="h-4 w-4 text-green-500" /> PDF Reports & Analytics</span>
              <span className="flex items-center gap-1"><Check className="h-4 w-4 text-green-500" /> WCAG 2.1 AA Compliant</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-center text-3xl font-bold">Enterprise-Grade Safety Features</h2>
          <p className="mt-4 text-center text-slate-600 dark:text-slate-400">Everything you need to protect your online meetings</p>
          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="rounded-2xl border bg-white p-6 shadow-sm dark:bg-slate-800">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/30"><f.icon className="h-6 w-6 text-blue-600 dark:text-blue-400" /></div>
                <h3 className="mt-4 text-lg font-semibold">{f.title}</h3><p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-center text-3xl font-bold">Trusted by Industry Leaders</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <div key={i} className="rounded-2xl border bg-white p-6 shadow-sm dark:bg-slate-800">
                <p className="text-sm italic text-slate-600 dark:text-slate-400">"{t.quote}"</p><p className="mt-4 font-semibold">{t.name}</p><p className="text-xs text-slate-500">{t.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-center text-3xl font-bold">Simple, Transparent Pricing</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {pricing.map((p, i) => (
              <div key={i} className={`relative rounded-2xl border bg-white p-8 shadow-sm dark:bg-slate-800 ${p.popular ? "border-blue-600 ring-2 ring-blue-600" : ""}`}>
                {p.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-4 py-1 text-xs font-semibold text-white">Most Popular</span>}
                <h3 className="text-xl font-bold">{p.name}</h3>
                <p className="mt-4 text-4xl font-extrabold">{p.price}<span className="text-lg font-normal text-slate-500">/mo</span></p>
                <ul className="mt-6 space-y-3">
                  {p.features.map((f, j) => (<li key={j} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400"><Check className="h-4 w-4 text-green-500" />{f}</li>))}
                </ul>
                <Link to="/register" className={`mt-8 block rounded-lg px-4 py-3 text-center text-sm font-semibold ${p.popular ? "bg-blue-600 text-white hover:bg-blue-700" : "border hover:bg-slate-50 dark:hover:bg-slate-700"}`}>Get Started</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid gap-8 md:grid-cols-4">
            <div><div className="flex items-center gap-2"><ShieldAlert className="h-6 w-6 text-blue-600" /><span className="text-lg font-bold">RMSI</span></div><p className="mt-2 text-sm text-slate-500">Real-Time Meeting Safety & Intelligence Platform</p></div>
            <div><h4 className="font-semibold">Product</h4><ul className="mt-3 space-y-2 text-sm text-slate-500"><li>Features</li><li>Pricing</li><li>Security</li><li>API</li></ul></div>
            <div><h4 className="font-semibold">Company</h4><ul className="mt-3 space-y-2 text-sm text-slate-500"><li>About</li><li>Blog</li><li>Careers</li><li>Contact</li></ul></div>
            <div><h4 className="font-semibold">Legal</h4><ul className="mt-3 space-y-2 text-sm text-slate-500"><li>Privacy Policy</li><li>Terms of Service</li><li>GDPR</li><li>SOC 2</li></ul></div>
          </div>
          <div className="mt-8 border-t pt-8 text-center text-sm text-slate-500">&copy; 2025 RMSI Platform. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
