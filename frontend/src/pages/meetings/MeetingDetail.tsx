import { useQuery } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import Card, { CardHeader, CardTitle } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { PageSkeleton } from "@/components/ui/Skeleton";
import {
  ArrowLeft, Video, Users, Clock, Calendar, Radio, FileText,
  AlertTriangle, Download, ExternalLink, Copy,
} from "lucide-react";
import toast from "react-hot-toast";

export default function MeetingDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: meeting, isLoading } = useQuery({
    queryKey: ["meeting", id],
    queryFn: async () => {
      const { data } = await api.get(`/meetings/${id}`);
      return data;
    },
  });

  const { data: transcript } = useQuery({
    queryKey: ["transcript", id],
    queryFn: async () => {
      const { data } = await api.get(`/meetings/${id}/transcript`);
      return data;
    },
    enabled: !!id,
  });

  const { data: participantsData } = useQuery({
    queryKey: ["participants", id],
    queryFn: async () => {
      const { data } = await api.get(`/meetings/${id}/participants`);
      return data;
    },
    enabled: !!id,
  });

  if (isLoading) return <PageSkeleton />;
  if (!meeting) return <div className="text-center py-20 text-muted-foreground">Meeting not found</div>;

  const utterances = transcript?.items || transcript || [];
  const participants = participantsData?.items || [];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <button onClick={() => navigate("/meetings")} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Meetings
        </button>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">{meeting.title}</h1>
            <p className="text-sm text-muted-foreground">{meeting.description || "No description"}</p>
          </div>
          <div className="flex gap-2">
            {meeting.gmeet_link ? (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => window.open(meeting.gmeet_link, "_blank")}>
                  <ExternalLink className="h-4 w-4" /> Join Meeting
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(meeting.gmeet_link);
                    toast.success("Meeting link copied!");
                  }}
                >
                  <Copy className="h-4 w-4" /> Copy Link
                </Button>
              </div>
            ) : meeting.platform === "google_meet" ? (
              <p className="text-sm text-red-600 dark:text-red-400">
                ⚠️ No meeting link available. Please connect Google account in Settings.
              </p>
            ) : null}
            <Button variant="outline" size="sm" onClick={() => navigate(`/meetings/${id}/summary`)}>
              <FileText className="h-4 w-4" /> Summary
            </Button>
            <Button size="sm" onClick={() => navigate(`/monitor/${id}`)}>
              <Radio className="h-4 w-4" /> Live Monitor
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Meeting Info Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Start Time</p>
              <p className="text-sm font-medium">{formatDateTime(meeting.start_time || meeting.created_at)}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
              <Clock className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Duration</p>
              <p className="text-sm font-medium">{meeting.duration_minutes || meeting.duration || 60} min</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
              <Users className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Participants</p>
              <p className="text-sm font-medium">{meeting.participant_count || 0}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30">
              <AlertTriangle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Incidents</p>
              <p className="text-sm font-medium">{meeting.incident_count || 0}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Status & Metadata */}
      <Card padding>
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <span className="text-xs text-muted-foreground">Status:</span>{" "}
            <StatusBadge status={meeting.status || "active"} />
          </div>
          <div>
            <span className="text-xs text-muted-foreground">Recording:</span>{" "}
            <span className={`text-sm font-medium ${meeting.is_recorded ? "text-green-600" : "text-muted-foreground"}`}>
              {meeting.is_recorded ? "Enabled" : "Disabled"}
            </span>
          </div>
          <div>
            <span className="text-xs text-muted-foreground">Meeting ID:</span>{" "}
            <span className="font-mono text-sm">{meeting.id}</span>
          </div>
        </div>
      </Card>

      {/* Transcript Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Live Transcript</CardTitle>
          <span className="text-xs text-muted-foreground">{utterances.length} utterances</span>
        </CardHeader>
        <div className="max-h-[500px] overflow-y-auto space-y-1">
          {utterances.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No transcript data available yet.</p>
          ) : (
            utterances.map((u: any, i: number) => (
              <div key={i} className="flex gap-3 rounded-lg p-3 hover:bg-accent/30 transition-colors">
                <span className="mt-0.5 font-mono text-xs text-muted-foreground w-12 shrink-0">
                  {u.start_time ? new Date(u.start_time * 1000).toISOString().substr(14, 5) : `#${i + 1}`}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-primary">{u.speaker || `Speaker ${(i % 4) + 1}`}</span>
                    {u.severity && u.severity !== "safe" && (
                      <Badge variant={u.severity as any} size="sm">{u.severity}</Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm">{u.text || u.content}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Participants */}
      <Card>
        <CardHeader>
          <CardTitle>Participants</CardTitle>
        </CardHeader>
        <div className="space-y-2">
          {participants.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">No participants yet.</p>
          ) : (
            participants.map((p: any) => (
              <div key={p.id} className="flex items-center gap-3 rounded-lg p-3 hover:bg-accent/30">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                  <span className="text-xs font-semibold text-primary">
                    {p.display_name?.charAt(0)?.toUpperCase() || "?"}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{p.display_name || "Unknown"}</p>
                  <p className="text-xs text-muted-foreground capitalize">{p.role}</p>
                </div>
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                  p.left_at
                    ? "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
                    : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                }`}>
                  {p.left_at ? "Left" : "Active"}
                </span>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
