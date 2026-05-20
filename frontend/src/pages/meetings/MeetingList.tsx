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
import Input from "@/components/ui/Input";
import EmptyState from "@/components/ui/EmptyState";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { Video, Plus, Search, Filter, Users, Clock, Calendar, ExternalLink } from "lucide-react";

export default function MeetingList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: meetings, isLoading } = useQuery({
    queryKey: ["meetings"],
    queryFn: async () => {
      const { data } = await api.get("/meetings");
      return data;
    },
  });

  if (isLoading) return <PageSkeleton />;

  const filtered = (meetings?.items || meetings || []).filter((m: any) => {
    const matchSearch = m.title?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || m.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const statuses = ["all", "active", "completed", "recording", "cancelled"];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Meetings</h1>
          <p className="text-sm text-muted-foreground">Manage and monitor all meetings</p>
        </div>
        <Button onClick={() => navigate("/meetings/new")}>
          <Plus className="h-4 w-4" /> New Meeting
        </Button>
      </motion.div>

      {/* Filters */}
      <Card padding className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search meetings..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border bg-background py-2 pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div className="flex gap-2">
          {statuses.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                statusFilter === s
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-accent"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </Card>

      {/* Meeting Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon="search"
          title="No meetings found"
          description="Try adjusting your search or filters, or create a new meeting."
          action={<Button onClick={() => navigate("/meetings/new")}><Plus className="h-4 w-4" /> New Meeting</Button>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((meeting: any, i: number) => (
            <motion.div
              key={meeting.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card hover padding className="cursor-pointer h-full" onClick={() => navigate(`/meetings/${meeting.id}`)}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/30">
                    <Video className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <StatusBadge status={meeting.status} />
                </div>
                <h3 className="font-semibold truncate">{meeting.title}</h3>
                {meeting.description && (
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{meeting.description}</p>
                )}
                <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{formatDateTime(meeting.start_time || meeting.created_at)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5" />
                    <span>{meeting.participant_count || 0} participants</span>
                  </div>
                  {meeting.duration && (
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{meeting.duration} min</span>
                    </div>
                  )}
                </div>
                {meeting.gmeet_link && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full mt-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      window.open(meeting.gmeet_link, "_blank");
                    }}
                  >
                    <ExternalLink className="h-3.5 w-3.5 mr-1" /> Join
                  </Button>
                )}
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={(e) => { e.stopPropagation(); navigate(`/meetings/${meeting.id}`); }}>
                    Details
                  </Button>
                  <Button variant="primary" size="sm" className="flex-1" onClick={(e) => { e.stopPropagation(); navigate(`/monitor/${meeting.id}`); }}>
                    Monitor
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
