import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import Card, { CardHeader, CardTitle } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { PageSkeleton } from "@/components/ui/Skeleton";
import Modal from "@/components/ui/Modal";
import {
  ArrowLeft, AlertTriangle, Clock, User, Video, MessageSquare,
  CheckCircle, XCircle, ArrowUpCircle, Shield, Brain,
} from "lucide-react";
import toast from "react-hot-toast";

export default function IncidentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [actionType, setActionType] = useState<"confirm" | "dismiss" | "escalate" | "resolve">("confirm");
  const [notes, setNotes] = useState("");

  const { data: incident, isLoading } = useQuery({
    queryKey: ["incident", id],
    queryFn: async () => {
      const { data } = await api.get(`/incidents/${id}`);
      return data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: { status: string; moderator_notes?: string }) => {
      const { data } = await api.patch(`/incidents/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incident", id] });
      queryClient.invalidateQueries({ queryKey: ["incidents"] });
      toast.success(`Incident ${actionType}ed successfully`);
      setShowConfirmModal(false);
      setNotes("");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.detail || "Action failed");
    },
  });

  if (isLoading) return <PageSkeleton />;
  if (!incident) return <div className="text-center py-20 text-muted-foreground">Incident not found</div>;

  const handleAction = (type: "confirm" | "dismiss" | "escalate" | "resolve") => {
    setActionType(type);
    setShowConfirmModal(true);
  };

  const confirmAction = () => {
    const statusMap = { confirm: "confirmed", dismiss: "dismissed", escalate: "escalated", resolve: "resolved" };
    updateMutation.mutate({ status: statusMap[actionType], moderator_notes: notes || undefined });
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <button onClick={() => navigate("/incidents")} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Incidents
        </button>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Incident Details</h1>
            <div className="mt-1 flex items-center gap-2">
              <Badge variant={incident.severity as any}>{incident.severity}</Badge>
              <StatusBadge status={incident.status} />
              {incident.pattern_type && <span className="text-xs capitalize text-muted-foreground">• {incident.pattern_type.replace(/_/g, " ")}</span>}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Info Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30"><AlertTriangle className="h-5 w-5 text-red-600" /></div><div><p className="text-xs text-muted-foreground">Severity</p><p className="text-sm font-bold capitalize">{incident.severity}</p></div></div></Card>
        <Card><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30"><Video className="h-5 w-5 text-blue-600" /></div><div><p className="text-xs text-muted-foreground">Meeting</p><p className="text-sm font-medium">{incident.meeting_title || "Unknown"}</p></div></div></Card>
        <Card><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30"><User className="h-5 w-5 text-purple-600" /></div><div><p className="text-xs text-muted-foreground">Speaker</p><p className="text-sm font-medium">{incident.speaker || "Unknown"}</p></div></div></Card>
        <Card><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30"><Clock className="h-5 w-5 text-green-600" /></div><div><p className="text-xs text-muted-foreground">Detected At</p><p className="text-sm font-medium">{formatDateTime(incident.detected_at || incident.created_at)}</p></div></div></Card>
      </div>

      {/* Transcript Context */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><MessageSquare className="h-5 w-5" /> Transcript Context</CardTitle></CardHeader>
        <div className="rounded-lg bg-muted/30 p-4">
          <p className="text-sm italic text-muted-foreground mb-2">⚠️ The following content may be sensitive:</p>
          <div className="rounded-lg border bg-card p-4">
            <p className="text-sm font-medium text-foreground">{incident.text || incident.utterance_text || "No transcript text available."}</p>
          </div>
          {(incident.context_before || incident.context_after) && (
            <div className="mt-3 space-y-1 text-xs text-muted-foreground">
              {incident.context_before && <p>← Before: {incident.context_before}</p>}
              {incident.context_after && <p>→ After: {incident.context_after}</p>}
            </div>
          )}
        </div>
      </Card>

      {/* AI Analysis */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Brain className="h-5 w-5" /> AI Analysis</CardTitle></CardHeader>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-muted/30 p-4 text-center">
            <p className="text-xs text-muted-foreground">Confidence</p>
            <p className="mt-1 text-2xl font-bold text-primary">{incident.confidence ? (incident.confidence * 100).toFixed(0) : "—"}%</p>
          </div>
          <div className="rounded-lg bg-muted/30 p-4 text-center">
            <p className="text-xs text-muted-foreground">Pattern Type</p>
            <p className="mt-1 text-lg font-semibold capitalize">{incident.pattern_type?.replace(/_/g, " ") || "Unknown"}</p>
          </div>
          <div className="rounded-lg bg-muted/30 p-4 text-center">
            <p className="text-xs text-muted-foreground">Model</p>
            <p className="mt-1 text-lg font-semibold">{incident.model_used || "DistilBERT + Llama 3.1"}</p>
          </div>
        </div>
        {incident.reasoning && (
          <div className="mt-4 rounded-lg border bg-card p-4">
            <p className="text-xs font-semibold text-muted-foreground mb-1">AI Reasoning</p>
            <p className="text-sm">{incident.reasoning}</p>
          </div>
        )}
      </Card>

      {/* Action Buttons */}
      <Card padding>
        <div className="flex flex-wrap gap-3">
          <Button variant="destructive" onClick={() => handleAction("confirm")} disabled={incident.status === "confirmed"}>
            <CheckCircle className="h-4 w-4" /> Confirm
          </Button>
          <Button variant="outline" onClick={() => handleAction("dismiss")} disabled={incident.status === "dismissed"}>
            <XCircle className="h-4 w-4" /> Dismiss
          </Button>
          <Button variant="secondary" onClick={() => handleAction("escalate")} disabled={incident.status === "escalated"}>
            <ArrowUpCircle className="h-4 w-4" /> Escalate
          </Button>
          <Button variant="outline" onClick={() => handleAction("resolve")} disabled={incident.status === "resolved"}>
            <Shield className="h-4 w-4" /> Resolve
          </Button>
        </div>
      </Card>

      {/* Moderator Notes */}
      {incident.moderator_notes && (
        <Card>
          <CardHeader><CardTitle>Moderator Notes</CardTitle></CardHeader>
          <p className="text-sm text-muted-foreground">{incident.moderator_notes}</p>
        </Card>
      )}

      {/* Confirm Modal */}
      <Modal open={showConfirmModal} onClose={() => setShowConfirmModal(false)} title={`${actionType.charAt(0).toUpperCase() + actionType.slice(1)} Incident`}>
        <p className="text-sm text-muted-foreground mb-4">
          Are you sure you want to {actionType} this {incident.severity} severity incident?
        </p>
        <div className="space-y-1.5 mb-4">
          <label className="text-sm font-medium">Notes (optional)</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
            placeholder="Add moderation notes..."
          />
        </div>
        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={() => setShowConfirmModal(false)}>Cancel</Button>
          <Button onClick={confirmAction} loading={updateMutation.isPending}>
            Confirm {actionType.charAt(0).toUpperCase() + actionType.slice(1)}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
