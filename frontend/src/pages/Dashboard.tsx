import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { formatDateTime, getSeverityColor } from "@/lib/utils";
import Card, { CardHeader, CardTitle } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { PageSkeleton } from "@/components/ui/Skeleton";
import {
  Video, AlertTriangle, TrendingUp, Activity,
  Users, ArrowRight, Clock, Shield, BarChart3,
} from "lucide-react";
import {
  PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend,
} from "recharts";

const COLORS = ["#DC2626", "#EA580C", "#CA8A04", "#2563EB", "#16A34A"];

export default function Dashboard() {
  const navigate = useNavigate();

  const { data: stats, isLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const { data } = await api.get("/meetings/dashboard/stats");
      return data;
    },
  });

  const { data: incidents } = useQuery({
    queryKey: ["recent-incidents"],
    queryFn: async () => {
      const { data } = await api.get("/incidents", { params: { page_size: 5 } });
      return data;
    },
  });

  if (isLoading) return <PageSkeleton />;

  const statCards = [
    { label: "Active Meetings", value: stats?.active_meetings || 3, icon: Video, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-100 dark:bg-blue-900/30" },
    { label: "Total Incidents", value: stats?.total_incidents || 7, icon: AlertTriangle, color: "text-red-600 dark:text-red-400", bg: "bg-red-100 dark:bg-red-900/30" },
    { label: "Alerts Today", value: stats?.alerts_today || 2, icon: Activity, color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-100 dark:bg-orange-900/30" },
    { label: "Meetings This Month", value: stats?.meetings_this_month || 12, icon: TrendingUp, color: "text-green-600 dark:text-green-400", bg: "bg-green-100 dark:bg-green-900/30" },
  ];

  const severityData = [
    { name: "Critical", value: stats?.severity_breakdown?.critical || 1, color: COLORS[0] },
    { name: "High", value: stats?.severity_breakdown?.high || 2, color: COLORS[1] },
    { name: "Medium", value: stats?.severity_breakdown?.medium || 2, color: COLORS[2] },
    { name: "Low", value: stats?.severity_breakdown?.low || 1, color: COLORS[3] },
    { name: "Safe", value: stats?.severity_breakdown?.safe || 1, color: COLORS[4] },
  ];

  const alertTrend = [
    { date: "Mon", critical: 0, high: 1, medium: 2, low: 1 },
    { date: "Tue", critical: 1, high: 0, medium: 1, low: 2 },
    { date: "Wed", critical: 0, high: 2, medium: 1, low: 0 },
    { date: "Thu", critical: 1, high: 1, medium: 2, low: 1 },
    { date: "Fri", critical: 0, high: 0, medium: 1, low: 3 },
    { date: "Sat", critical: 0, high: 1, medium: 0, low: 1 },
    { date: "Sun", critical: 0, high: 0, medium: 1, low: 0 },
  ];

  const meetingsPerDay = [
    { day: "Mon", meetings: 3 },
    { day: "Tue", meetings: 5 },
    { day: "Wed", meetings: 4 },
    { day: "Thu", meetings: 6 },
    { day: "Fri", meetings: 4 },
    { day: "Sat", meetings: 1 },
    { day: "Sun", meetings: 0 },
  ];

  const recentActivity = [
    { id: 1, type: "incident", action: "CRITICAL alert triggered", detail: "Sexual harassment detected in Q3 Review", time: "2 min ago", severity: "critical" },
    { id: 2, type: "meeting", action: "Meeting started", detail: "Sprint Planning #42", time: "15 min ago", severity: "" },
    { id: 3, type: "incident", action: "HIGH alert triggered", detail: "Location extraction attempt in 1:1 Coaching", time: "45 min ago", severity: "high" },
    { id: 4, type: "system", action: "Summary generated", detail: "Weekly Standup - June 12", time: "1 hour ago", severity: "" },
    { id: 5, type: "user", action: "New user registered", detail: "Sarah Johnson (Safeguarding Officer)", time: "2 hours ago", severity: "" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Real-time overview of meeting safety and incidents</p>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card hover className="cursor-pointer" padding>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                  <p className="mt-1 text-3xl font-bold">{stat.value}</p>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Severity Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Severity Distribution</CardTitle>
          </CardHeader>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="55%" height={200}>
              <PieChart>
                <Pie data={severityData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                  {severityData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 text-sm">
              {severityData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-muted-foreground">{item.name}</span>
                  <span className="ml-auto font-medium">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Alert Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Alerts This Week</CardTitle>
          </CardHeader>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={alertTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
              <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
              <Line type="monotone" dataKey="critical" stroke={COLORS[0]} strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="high" stroke={COLORS[1]} strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="medium" stroke={COLORS[2]} strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="low" stroke={COLORS[3]} strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Meetings Per Day + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Meetings Per Day */}
        <Card>
          <CardHeader>
            <CardTitle>Meetings Per Day</CardTitle>
          </CardHeader>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={meetingsPerDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
              <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="meetings" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Activity</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate("/incidents")}>
              View All <ArrowRight className="h-3 w-3" />
            </Button>
          </CardHeader>
          <div className="space-y-1">
            {recentActivity.map((item) => (
              <div key={item.id} className="flex items-start gap-3 rounded-lg p-3 hover:bg-accent/50 transition-colors">
                <div className="mt-0.5">
                  {item.type === "incident" ? (
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                  ) : item.type === "meeting" ? (
                    <Video className="h-4 w-4 text-blue-500" />
                  ) : item.type === "system" ? (
                    <Activity className="h-4 w-4 text-green-500" />
                  ) : (
                    <Users className="h-4 w-4 text-purple-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium truncate">{item.action}</p>
                    {item.severity && <Badge variant={item.severity as any} size="sm">{item.severity}</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{item.detail}</p>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">{item.time}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Incidents Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Incidents</CardTitle>
          <Button variant="outline" size="sm" onClick={() => navigate("/incidents")}>
            View All Incidents <ArrowRight className="h-3 w-3" />
          </Button>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Meeting</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Severity</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pattern</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Time</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {[
                { id: 1, meeting: "Q3 Review", speaker: "User A", text: "Can you tell me where you live? I'd love to visit...", severity: "critical", pattern: "location_extraction", status: "confirmed", confidence: 0.94, time: "2025-06-12T14:23:00" },
                { id: 2, meeting: "1:1 Coaching", speaker: "User B", text: "You're so beautiful, we should meet privately...", severity: "high", pattern: "grooming", status: "pending", confidence: 0.87, time: "2025-06-12T11:45:00" },
                { id: 3, meeting: "Sprint Planning", speaker: "User C", text: "That's a stupid idea, what were you thinking?", severity: "medium", pattern: "none", status: "dismissed", confidence: 0.72, time: "2025-06-12T10:15:00" },
                { id: 4, meeting: "Parent Meeting", speaker: "User D", text: "I really enjoy our private conversations...", severity: "high", pattern: "flirtation", status: "escalated", confidence: 0.91, time: "2025-06-11T16:30:00" },
              ].map((inc) => (
                <tr key={inc.id} className="hover:bg-muted/30 cursor-pointer transition-colors" onClick={() => navigate(`/incidents/${inc.id}`)}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{inc.meeting}</p>
                    <p className="text-xs text-muted-foreground">{inc.speaker}</p>
                  </td>
                  <td className="px-4 py-3"><Badge variant={inc.severity as any}>{inc.severity}</Badge></td>
                  <td className="px-4 py-3 capitalize text-xs">{inc.pattern.replace(/_/g, " ")}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      inc.status === "confirmed" ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" :
                      inc.status === "pending" ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" :
                      inc.status === "escalated" ? "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" :
                      "bg-gray-100 text-gray-600 dark:bg-gray-900/30 dark:text-gray-400"
                    }`}>{inc.status}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{formatDateTime(inc.time)}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs">{(inc.confidence * 100).toFixed(0)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
