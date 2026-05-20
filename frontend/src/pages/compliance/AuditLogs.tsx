import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import api from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import Card, { CardHeader, CardTitle } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { Shield, Search, Clock, User, Download, Filter } from "lucide-react";
import toast from "react-hot-toast";

export default function AuditLogs() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const { data: logs, isLoading } = useQuery({
    queryKey: ["audit-logs", page],
    queryFn: async () => {
      const { data } = await api.get("/audit-logs", { params: { page, page_size: pageSize } });
      return data;
    },
  });

  const handleExport = async () => {
    try {
      const response = await api.get("/audit-logs", { params: { page_size: 1000 }, responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = "audit-logs.csv";
      link.click();
      toast.success("Exported audit logs");
    } catch {
      toast.error("Export failed");
    }
  };

  if (isLoading) return <PageSkeleton />;

  const items = logs?.items || logs || [];

  const actionColors: Record<string, string> = {
    login: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    logout: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
    incident_confirmed: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    incident_dismissed: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    incident_escalated: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    user_created: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    user_deactivated: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    config_updated: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Audit Logs</h1>
          <p className="text-sm text-muted-foreground">Immutable record of all system actions</p>
        </div>
        <Button variant="outline" onClick={handleExport}><Download className="h-4 w-4" /> Export</Button>
      </motion.div>

      <Card padding>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search audit logs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border bg-background py-2 pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Timestamp</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">User</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Action</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Details</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {items.length === 0 ? (
                <tr><td colSpan={5} className="py-12 text-center text-muted-foreground">No audit logs found</td></tr>
              ) : (
                items.map((log: any, i: number) => (
                  <tr key={log.id || i} className="hover:bg-muted/30">
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {formatDateTime(log.created_at)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-xs"><User className="h-3 w-3" /> {log.user_email || log.user_name || "System"}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${actionColors[log.action] || "bg-gray-100 text-gray-800"}`}>
                        {log.action?.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground max-w-xs truncate">{log.details || log.description || "—"}</td>
                    <td className="px-4 py-3 text-xs font-mono text-muted-foreground">{log.ip_address || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {logs?.total && (
          <div className="flex items-center justify-between border-t px-4 py-3">
            <p className="text-xs text-muted-foreground">Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, logs.total)} of {logs.total}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <Button variant="outline" size="sm" disabled={page * pageSize >= logs.total} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
