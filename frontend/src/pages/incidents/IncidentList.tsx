import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { AlertTriangle, Search, Filter, ArrowRight, Clock, User } from "lucide-react";

export default function IncidentList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: incidents, isLoading } = useQuery({
    queryKey: ["incidents"],
    queryFn: async () => {
      const { data } = await api.get("/incidents");
      return data;
    },
  });

  if (isLoading) return <PageSkeleton />;

  const items = incidents?.items || incidents || [];
  const filtered = items.filter((inc: any) => {
    const matchSearch = (inc.meeting_title || inc.text || "").toLowerCase().includes(search.toLowerCase());
    const matchSeverity = severityFilter === "all" || inc.severity === severityFilter;
    const matchStatus = statusFilter === "all" || inc.status === statusFilter;
    return matchSearch && matchSeverity && matchStatus;
  });

  const severities = ["all", "critical", "high", "medium", "low", "safe"];
  const statuses = ["all", "pending", "confirmed", "dismissed", "escalated", "resolved"];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">Incidents</h1>
        <p className="text-sm text-muted-foreground">Review and manage detected incidents</p>
      </motion.div>

      <Card padding className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search incidents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border bg-background py-2 pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-muted-foreground self-center mr-1">Severity:</span>
          {severities.map((s) => (
            <button key={s} onClick={() => setSeverityFilter(s)} className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize ${severityFilter === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"}`}>
              {s}
            </button>
          ))}
          <span className="text-xs text-muted-foreground self-center ml-4 mr-1">Status:</span>
          {statuses.map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)} className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize ${statusFilter === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"}`}>
              {s}
            </button>
          ))}
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState icon="search" title="No incidents found" description="Try adjusting your filters." />
      ) : (
        <div className="space-y-3">
          {filtered.map((incident: any) => (
            <motion.div key={incident.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card hover padding className="cursor-pointer" onClick={() => navigate(`/incidents/${incident.id}`)}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      incident.severity === "critical" ? "bg-red-100 dark:bg-red-900/30" :
                      incident.severity === "high" ? "bg-orange-100 dark:bg-orange-900/30" :
                      incident.severity === "medium" ? "bg-yellow-100 dark:bg-yellow-900/30" :
                      "bg-blue-100 dark:bg-blue-900/30"
                    }`}>
                      <AlertTriangle className={`h-4 w-4 ${
                        incident.severity === "critical" ? "text-red-600" : "text-orange-600"
                      }`} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-sm">{incident.meeting_title || "Unknown Meeting"}</h3>
                        <Badge variant={incident.severity as any} size="sm">{incident.severity}</Badge>
                        <StatusBadge status={incident.status} />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{incident.text || incident.utterance_text || "No transcript context"}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><User className="h-3 w-3" /> {incident.speaker || "Unknown"}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {formatDateTime(incident.detected_at || incident.created_at)}</span>
                        {incident.pattern_type && <span className="capitalize">Pattern: {incident.pattern_type.replace(/_/g, " ")}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {incident.confidence && (
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Confidence</p>
                        <p className="text-sm font-mono font-bold">{(incident.confidence * 100).toFixed(0)}%</p>
                      </div>
                    )}
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
