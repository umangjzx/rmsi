import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import api from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { PageSkeleton } from "@/components/ui/Skeleton";
import {
  Bell,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle,
  Mail,
  Clock,
  User,
  Filter,
  Check,
  X,
} from "lucide-react";

interface Notification {
  id: string;
  type: "incident" | "system" | "alert" | "summary";
  severity: "critical" | "high" | "medium" | "low" | "info";
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  metadata?: {
    meeting_id?: string;
    meeting_title?: string;
    incident_id?: string;
    speaker?: string;
  };
}

export default function NotificationCenter() {
  const [filter, setFilter] = useState("all");
  const [showOnlyUnread, setShowOnlyUnread] = useState(false);

  const { data: notifications, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      // Fetch incidents as notifications
      const { data: incidents } = await api.get("/incidents");
      const incidentNotifications: Notification[] = (incidents.items || incidents || []).map(
        (inc: any) => ({
          id: inc.id,
          type: "incident" as const,
          severity: inc.severity,
          title: `${inc.severity?.toUpperCase()} Incident Detected`,
          message: inc.transcript_excerpt || "New incident requires review",
          read: inc.status === "resolved" || inc.status === "dismissed",
          created_at: inc.created_at || new Date().toISOString(),
          metadata: {
            meeting_id: inc.meeting_id,
            meeting_title: inc.meeting_title,
            incident_id: inc.id,
            speaker: inc.speaker_label,
          },
        })
      );

      // Add some system notifications
      const systemNotifications: Notification[] = [
        {
          id: "sys-1",
          type: "system",
          severity: "info",
          title: "System Update",
          message: "New AI models have been deployed for improved detection accuracy.",
          read: true,
          created_at: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: "sys-2",
          type: "alert",
          severity: "high",
          title: "Email Alert Sent",
          message: "Critical incident alert sent to safeguarding team.",
          read: false,
          created_at: new Date(Date.now() - 3600000).toISOString(),
          metadata: {
            meeting_title: "Q3 Project Review & Planning",
          },
        },
      ];

      return [...incidentNotifications, ...systemNotifications].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    },
  });

  const handleMarkAsRead = async (notificationId: string) => {
    // In a real implementation, this would call an API endpoint
    console.log("Marking notification as read:", notificationId);
  };

  const handleMarkAllAsRead = async () => {
    console.log("Marking all notifications as read");
  };

  if (isLoading) return <PageSkeleton />;

  const items = notifications || [];
  const filtered = items.filter((notif: Notification) => {
    const matchFilter = filter === "all" || notif.severity === filter;
    const matchUnread = !showOnlyUnread || !notif.read;
    return matchFilter && matchUnread;
  });

  const unreadCount = items.filter((n: Notification) => !n.read).length;

  const severityColors = {
    critical: "bg-red-500",
    high: "bg-orange-500",
    medium: "bg-yellow-500",
    low: "bg-blue-500",
    info: "bg-gray-500",
  };

  const severityIcons = {
    critical: AlertTriangle,
    high: AlertCircle,
    medium: Info,
    low: Info,
    info: Bell,
  };

  const filterOptions = [
    { value: "all", label: "All", count: items.length },
    { value: "critical", label: "Critical", count: items.filter((n: Notification) => n.severity === "critical").length },
    { value: "high", label: "High", count: items.filter((n: Notification) => n.severity === "high").length },
    { value: "medium", label: "Medium", count: items.filter((n: Notification) => n.severity === "medium").length },
    { value: "low", label: "Low", count: items.filter((n: Notification) => n.severity === "low").length },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Bell className="h-6 w-6" />
              Notification Center
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {unreadCount > 0
                ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}`
                : "All caught up!"}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" onClick={handleMarkAllAsRead}>
              <Check className="h-4 w-4 mr-2" />
              Mark All as Read
            </Button>
          )}
        </div>
      </motion.div>

      {/* Filter Controls */}
      <Card padding className="space-y-4">
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Filter by severity:</span>
          {filterOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setFilter(option.value)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                filter === option.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {option.label}
              {option.count > 0 && (
                <span className="ml-1 opacity-70">({option.count})</span>
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="showUnread"
            checked={showOnlyUnread}
            onChange={(e) => setShowOnlyUnread(e.target.checked)}
            className="rounded border-gray-300"
          />
          <label htmlFor="showUnread" className="text-sm cursor-pointer">
            Show only unread notifications
          </label>
        </div>
      </Card>

      {/* Notifications List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <EmptyState
            icon="empty"
            title="No notifications"
            description="You're all caught up! Check back later for updates."
          />
        ) : (
          filtered.map((notif: Notification, index: number) => {
            const Icon = severityIcons[notif.severity] || Bell;
            return (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card
                  padding
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    !notif.read ? "border-l-4 border-l-primary bg-primary/5" : "opacity-75"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {/* Severity Indicator */}
                    <div className={`p-2 rounded-lg ${severityColors[notif.severity]}`}>
                      <Icon className="h-5 w-5 text-white" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <h3 className="font-semibold text-sm">{notif.title}</h3>
                          <p className="text-sm text-muted-foreground mt-1">{notif.message}</p>

                          {/* Metadata */}
                          {notif.metadata && (
                            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                              {notif.metadata.meeting_title && (
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {notif.metadata.meeting_title}
                                </span>
                              )}
                              {notif.metadata.speaker && (
                                <span className="flex items-center gap-1">
                                  <User className="h-3 w-3" />
                                  {notif.metadata.speaker}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {formatDateTime(notif.created_at)}
                          </span>
                          {!notif.read && (
                            <button
                              onClick={() => handleMarkAsRead(notif.id)}
                              className="p-1 hover:bg-secondary rounded"
                              title="Mark as read"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
