import { useState } from "react";
import { motion } from "framer-motion";
import Card, { CardHeader, CardTitle } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import api from "@/lib/api";
import toast from "react-hot-toast";
import {
  BarChart3, Download, Calendar, TrendingDown, TrendingUp, Activity, Filter,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend,
} from "recharts";

const COLORS = ["#DC2626", "#EA580C", "#CA8A04", "#2563EB", "#16A34A"];

const incidentTrends = [
  { week: "W1", critical: 2, high: 3, medium: 5, low: 4 },
  { week: "W2", critical: 1, high: 4, medium: 3, low: 6 },
  { week: "W3", critical: 3, high: 2, medium: 4, low: 3 },
  { week: "W4", critical: 0, high: 5, medium: 6, low: 2 },
  { week: "W5", critical: 1, high: 3, medium: 2, low: 5 },
  { week: "W6", critical: 2, high: 1, medium: 3, low: 4 },
];

const falsePositives = [
  { month: "Jan", rate: 12 },
  { month: "Feb", rate: 10 },
  { month: "Mar", rate: 8 },
  { month: "Apr", rate: 6 },
  { month: "May", rate: 5 },
  { month: "Jun", rate: 4 },
];

const meetingStats = [
  { name: "Total", value: 156 },
  { name: "With Incidents", value: 23 },
  { name: "Clean", value: 133 },
];

const detectionAccuracy = [
  { name: "True Positive", value: 87, color: "#16A34A" },
  { name: "False Positive", value: 5, color: "#EA580C" },
  { name: "True Negative", value: 95, color: "#2563EB" },
  { name: "False Negative", value: 3, color: "#DC2626" },
];

export default function Reports() {
  const [dateRange, setDateRange] = useState("30d");

  const handleExportCSV = async () => {
    try {
      const response = await api.get("/reports/export", { params: { format: "csv" }, responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = "incidents-report.csv";
      link.click();
      toast.success("CSV exported");
    } catch {
      toast.error("Export failed");
    }
  };

  const handleExportPDF = async () => {
    try {
      const response = await api.get("/reports/export", { params: { format: "pdf" }, responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = "incidents-report.pdf";
      link.click();
      toast.success("PDF exported");
    } catch {
      toast.error("Export failed");
    }
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Reports & Analytics</h1>
          <p className="text-sm text-muted-foreground">Comprehensive incident analysis and reporting</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportCSV}><Download className="h-4 w-4" /> CSV</Button>
          <Button onClick={handleExportPDF}><Download className="h-4 w-4" /> PDF Report</Button>
        </div>
      </motion.div>

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Incidents", value: "47", change: "+12%", up: true, icon: Activity },
          { label: "False Positive Rate", value: "4.2%", change: "-2.1%", up: false, icon: TrendingDown },
          { label: "Avg Response Time", value: "23s", change: "-8s", up: false, icon: BarChart3 },
          { label: "Detection Accuracy", value: "94.5%", change: "+3.2%", up: true, icon: TrendingUp },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                  <p className="mt-1 text-2xl font-bold">{stat.value}</p>
                  <p className={`mt-1 text-xs font-medium ${stat.up ? "text-green-600" : "text-red-600"}`}>
                    {stat.change} from last month
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                  <stat.icon className="h-5 w-5 text-primary" />
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Incident Trends */}
        <Card>
          <CardHeader><CardTitle>Incident Trends (Weekly)</CardTitle></CardHeader>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={incidentTrends}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="week" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
              <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
              <Tooltip contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "12px" }} />
              <Legend />
              <Line type="monotone" dataKey="critical" stroke={COLORS[0]} strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="high" stroke={COLORS[1]} strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="medium" stroke={COLORS[2]} strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="low" stroke={COLORS[3]} strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* False Positive Rate */}
        <Card>
          <CardHeader><CardTitle>False Positive Rate (Monthly)</CardTitle></CardHeader>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={falsePositives}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
              <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" unit="%" />
              <Tooltip contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "12px" }} />
              <Bar dataKey="rate" fill="#EA580C" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Detection Accuracy Pie */}
        <Card>
          <CardHeader><CardTitle>Detection Accuracy</CardTitle></CardHeader>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={detectionAccuracy} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value" nameKey="name">
                {detectionAccuracy.map((entry, idx) => (
                  <Cell key={`cell-${idx}`} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Meeting Statistics */}
        <Card>
          <CardHeader><CardTitle>Meeting Statistics</CardTitle></CardHeader>
          <div className="space-y-6 pt-4">
            {[
              { label: "Total Meetings", value: 156, total: 156, color: "bg-blue-500" },
              { label: "With Incidents", value: 23, total: 156, color: "bg-red-500" },
              { label: "Clean Meetings", value: 133, total: 156, color: "bg-green-500" },
              { label: "Avg Duration", value: 42, total: 60, color: "bg-purple-500", unit: " min" },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <span className="text-sm font-bold">{item.value}{item.unit || ""}</span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted">
                  <div className={`h-2 rounded-full ${item.color}`} style={{ width: `${(item.value / item.total) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
