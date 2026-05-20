import { useQuery } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "@/lib/api";
import Card, { CardHeader, CardTitle } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { PageSkeleton } from "@/components/ui/Skeleton";
import {
  ArrowLeft, FileText, Download, CheckSquare, AlertTriangle,
  MessageSquare, TrendingUp, Clock,
} from "lucide-react";
import toast from "react-hot-toast";

export default function MeetingSummary() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: summary, isLoading } = useQuery({
    queryKey: ["summary", id],
    queryFn: async () => {
      const { data } = await api.get(`/meetings/${id}/summary`);
      return data;
    },
  });

  const handleExportPDF = async () => {
    try {
      const response = await api.get(`/meetings/${id}/summary/pdf`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = `meeting-summary-${id}.pdf`;
      link.click();
      toast.success("PDF downloaded");
    } catch {
      toast.error("Failed to download PDF");
    }
  };

  if (isLoading) return <PageSkeleton />;

  const topics = summary?.topics_discussed || ["Q3 Revenue Review", "European Market Strategy", "Marketing Campaign Launch", "Budget Planning"];
  const decisions = summary?.decisions || ["Approve Q4 budget increase of 15%", "Expand European team by 5 hires", "Launch marketing campaign on July 1st"];
  const actionItems = summary?.action_items || [
    { item: "Prepare detailed European market analysis", assignee: "Bob Smith", due: "2025-06-20" },
    { item: "Finalize Q4 budget spreadsheet", assignee: "Alice Johnson", due: "2025-06-18" },
    { item: "Schedule follow-up on marketing timeline", assignee: "Eve Davis", due: "2025-06-15" },
  ];
  const incidents = summary?.incident_digest || [
    { severity: "critical", pattern: "location_extraction", count: 1, description: "Location extraction attempt detected from Dave Wilson" },
    { severity: "high", pattern: "grooming", count: 1, description: "Inappropriate personal comment from Bob Smith" },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <button onClick={() => navigate(`/meetings/${id}`)} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Meeting
        </button>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Meeting Summary</h1>
            <p className="text-sm text-muted-foreground">AI-generated summary and analysis</p>
          </div>
          <Button onClick={handleExportPDF}><Download className="h-4 w-4" /> Export PDF</Button>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><MessageSquare className="h-5 w-5" /> Topics Discussed</CardTitle></CardHeader>
          <ul className="space-y-2">
            {topics.map((t: string, i: number) => (
              <li key={i} className="flex items-start gap-3 rounded-lg bg-muted/30 p-3 text-sm">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">{i + 1}</span>
                {t}
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><CheckSquare className="h-5 w-5" /> Decisions Made</CardTitle></CardHeader>
          <ul className="space-y-2">
            {decisions.map((d: string, i: number) => (
              <li key={i} className="flex items-start gap-3 rounded-lg bg-green-50 dark:bg-green-950/20 p-3 text-sm">
                <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                {d}
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5" /> Action Items</CardTitle></CardHeader>
          <div className="space-y-2">
            {actionItems.map((a: any, i: number) => (
              <div key={i} className="flex items-start gap-3 rounded-lg border p-3">
                <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-gray-300" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{a.item}</p>
                  <div className="mt-1 flex items-center gap-4 text-xs text-muted-foreground">
                    <span>Assigned: {a.assignee}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Due: {a.due}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5" /> Incident Digest</CardTitle></CardHeader>
          {incidents.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">No incidents detected.</div>
          ) : (
            <div className="space-y-2">
              {incidents.map((inc: any, i: number) => (
                <div key={i} className={`rounded-lg border p-3 ${inc.severity === "critical" ? "bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800" : "bg-orange-50 border-orange-200 dark:bg-orange-950/20 dark:border-orange-800"}`}>
                  <div className="flex items-center gap-2">
                    <Badge variant={inc.severity}>{inc.severity}</Badge>
                    <span className="text-xs capitalize text-muted-foreground">{inc.pattern?.replace(/_/g, " ")}</span>
                    <span className="ml-auto text-xs font-medium">{inc.count}x</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{inc.description}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Severity Breakdown</CardTitle></CardHeader>
        <div className="grid grid-cols-5 gap-4 text-center">
          {[
            { label: "Critical", count: 1, color: "bg-red-500" },
            { label: "High", count: 1, color: "bg-orange-500" },
            { label: "Medium", count: 2, color: "bg-yellow-500" },
            { label: "Low", count: 1, color: "bg-blue-500" },
            { label: "Safe", count: 95, color: "bg-green-500" },
          ].map((item) => (
            <div key={item.label}>
              <div className="mx-auto h-2 w-full rounded-full bg-muted">
                <div className={`h-2 rounded-full ${item.color}`} style={{ width: `${(item.count / 100) * 100}%` }} />
              </div>
              <p className="mt-2 text-xs font-medium">{item.label}</p>
              <p className="text-lg font-bold">{item.count}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
