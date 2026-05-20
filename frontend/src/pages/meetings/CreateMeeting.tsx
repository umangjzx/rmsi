import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "@/lib/api";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { ArrowLeft, Video, Users, Clock, Calendar as CalendarIcon } from "lucide-react";
import toast from "react-hot-toast";

export default function CreateMeeting() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    start_time: new Date().toISOString().slice(0, 16),
    duration_minutes: 60,
    max_participants: 50,
    is_recorded: true,
    platform: "google_meet",
  });

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value;
    setForm((f) => ({ ...f, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const start = new Date(form.start_time);
      const end = new Date(start.getTime() + Number(form.duration_minutes) * 60000);
      const { data } = await api.post("/meetings", {
        title: form.title,
        description: form.description,
        platform: form.platform,
        scheduled_start_time: start.toISOString(),
        scheduled_end_time: end.toISOString(),
        duration_minutes: Number(form.duration_minutes),
        max_participants: Number(form.max_participants),
      });
      toast.success("Meeting created successfully!");
      navigate(`/meetings/${data.id}`);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to create meeting");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <button onClick={() => navigate("/meetings")} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Meetings
        </button>
        <h1 className="text-2xl font-bold">Create New Meeting</h1>
        <p className="text-sm text-muted-foreground">Set up a new meeting for monitoring</p>
      </motion.div>

      <Card className="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Meeting Title"
            icon={<Video className="h-4 w-4" />}
            placeholder="e.g., Q3 Review, Sprint Planning"
            value={form.title}
            onChange={update("title")}
            required
          />

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Description</label>
            <textarea
              placeholder="Meeting agenda and details..."
              value={form.description}
              onChange={update("description")}
              rows={3}
              className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Platform</label>
            <select
              value={form.platform}
              onChange={update("platform")}
              className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option value="google_meet">Google Meet</option>
              <option value="zoom">Zoom</option>
              <option value="teams">Microsoft Teams</option>
            </select>
            {form.platform === "google_meet" && (
              <p className="text-xs text-amber-600 dark:text-amber-400">
                ⚠️ Requires Google account connection in Settings
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Start Time"
              type="datetime-local"
              icon={<CalendarIcon className="h-4 w-4" />}
              value={form.start_time}
              onChange={update("start_time")}
              required
            />
            <Input
              label="Duration (minutes)"
              type="number"
              icon={<Clock className="h-4 w-4" />}
              value={form.duration_minutes}
              onChange={update("duration_minutes")}
              min={5}
              max={480}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Max Participants"
              type="number"
              icon={<Users className="h-4 w-4" />}
              value={form.max_participants}
              onChange={update("max_participants")}
              min={2}
              max={1000}
            />
            <div className="flex items-end pb-1 gap-3">
              <label className="flex items-center gap-3 rounded-lg border px-4 py-2.5 cursor-pointer hover:bg-accent transition-colors">
                <input
                  type="checkbox"
                  checked={form.is_recorded}
                  onChange={update("is_recorded")}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="text-sm font-medium">Record</span>
              </label>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={loading}>
              <Video className="h-4 w-4" /> Create Meeting
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate("/meetings")}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
