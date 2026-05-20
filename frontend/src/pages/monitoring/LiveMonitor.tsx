import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { io, Socket } from "socket.io-client";
import api from "@/lib/api";
import { formatTime } from "@/lib/utils";
import Card, { CardHeader, CardTitle } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import {
  ArrowLeft, Radio, AlertTriangle, Users, Mic, MicOff,
  Video, VideoOff, Shield, Pause, Play,
} from "lucide-react";
import toast from "react-hot-toast";

interface TranscriptEntry {
  id: string | number;
  time: number;
  speaker: string;
  text: string;
  severity: string;
}

interface AlertEntry {
  id: string;
  time: number;
  speaker: string;
  text: string;
  severity: string;
}

export default function LiveMonitor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [alerts, setAlerts] = useState<AlertEntry[]>([]);
  const [participantCount, setParticipantCount] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Fetch participant count
  useEffect(() => {
    if (!id) return;
    api.get(`/meetings/${id}/participants`).then((res) => {
      setParticipantCount(res.data.items?.length || 0);
    }).catch(() => {});
  }, [id]);

  // Auto-scroll transcript
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcripts]);

  // Socket.IO connection
  useEffect(() => {
    const socket = io("http://localhost:8000", {
      transports: ["websocket"],
      reconnection: true,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
      if (id) socket.emit("join_room", { meeting_id: id });
    });

    socket.on("transcript", (data: any) => {
      setTranscripts((prev) => [
        ...prev,
        {
          id: data.utterance_id || Date.now(),
          time: data.start_time || 0,
          speaker: data.speaker || "Unknown",
          text: data.text || "",
          severity: data.severity || "safe",
        },
      ]);
    });

    socket.on("incident_alert", (data: any) => {
      const alert = {
        id: data.incident_id || Date.now().toString(),
        time: data.timestamp || 0,
        speaker: data.speaker || "Unknown",
        text: data.text || "",
        severity: data.severity || "high",
      };
      setAlerts((prev) => [...prev, alert]);
      toast.error(
        `${data.severity?.toUpperCase()} alert: ${data.text?.slice(0, 60)}...`,
        { duration: 5000 }
      );
    });

    socket.on("monitoring_error", (data: any) => {
      toast.error(data.error || "Monitoring error");
    });

    return () => {
      socket.disconnect();
    };
  }, [id]);

  const startMonitoring = useCallback(async () => {
    if (!id || !socketRef.current) return;

    try {
      // Request audio from user (microphone or system audio via display media)
      // For Google Meet monitoring, the user should share their system audio
      // or use a virtual audio cable. We'll request microphone by default.
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      mediaRecorderRef.current = mediaRecorder;

      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        if (blob.size === 0) return;
        const arrayBuffer = await blob.arrayBuffer();
        const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
        socketRef.current?.emit("audio_chunk", {
          meeting_id: id,
          chunk: base64,
          speaker: "Speaker",
          duration: 3.0,
        });
        chunks.length = 0;
      };

      mediaRecorder.start();

      // Send audio chunks every 3 seconds
      audioIntervalRef.current = setInterval(() => {
        if (mediaRecorder.state === "recording") {
          mediaRecorder.stop();
          mediaRecorder.start();
        }
      }, 3000);

      // Tell backend monitoring started
      socketRef.current.emit("start_monitoring", { meeting_id: id });
      setIsMonitoring(true);
      toast.success("Monitoring started — audio is being captured");
    } catch (err: any) {
      toast.error(err.message || "Failed to access microphone");
    }
  }, [id]);

  const stopMonitoring = useCallback(() => {
    if (audioIntervalRef.current) {
      clearInterval(audioIntervalRef.current);
      audioIntervalRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    socketRef.current?.emit("stop_monitoring", { meeting_id: id });
    setIsMonitoring(false);
    toast("Monitoring stopped");
  }, [id]);

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <button onClick={() => navigate(`/meetings/${id}`)} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Meeting
        </button>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Live Monitor</h1>
            <p className="text-sm text-muted-foreground">Real-time meeting safety monitoring</p>
          </div>
          <div className="flex gap-2">
            {!isMonitoring ? (
              <Button onClick={startMonitoring}>
                <Play className="h-4 w-4" /> Start Monitoring
              </Button>
            ) : (
              <Button variant="destructive" onClick={stopMonitoring}>
                <Pause className="h-4 w-4" /> Stop Monitoring
              </Button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Status Bar */}
      <Card padding>
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2">
            <div className={`h-2.5 w-2.5 rounded-full ${isMonitoring ? "bg-green-500 animate-pulse" : "bg-gray-400"}`} />
            <span className="text-sm font-medium">{isMonitoring ? "Live" : "Stopped"}</span>
          </div>
          <button onClick={() => setIsMuted(!isMuted)} className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm ${isMuted ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" : "hover:bg-accent"}`}>
            {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {isMuted ? "Muted" : "Mic On"}
          </button>
          <button onClick={() => setIsVideoOn(!isVideoOn)} className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm ${!isVideoOn ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" : "hover:bg-accent"}`}>
            {isVideoOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
            {isVideoOn ? "Video On" : "Video Off"}
          </button>
          <div className="flex items-center gap-2 ml-auto">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">{participantCount} participants</span>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Transcript Panel */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Live Transcript</CardTitle>
              <span className="text-xs text-muted-foreground">{transcripts.length} utterances</span>
            </CardHeader>
            <div ref={scrollRef} className="max-h-[500px] overflow-y-auto space-y-1">
              {transcripts.length === 0 ? (
                <div className="py-16 text-center">
                  <Radio className="mx-auto h-10 w-10 text-muted-foreground/50" />
                  <p className="mt-4 text-sm text-muted-foreground">
                    {isMonitoring ? "Waiting for speech..." : "Click 'Start Monitoring' to begin"}
                  </p>
                </div>
              ) : (
                transcripts.map((t, i) => (
                  <motion.div
                    key={t.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex gap-3 rounded-lg p-3 ${
                      t.severity === "critical" ? "bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800" :
                      t.severity === "high" ? "bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800" :
                      "hover:bg-accent/30"
                    }`}
                  >
                    <span className="mt-0.5 font-mono text-xs text-muted-foreground w-12 shrink-0">
                      {formatTime(t.time)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-primary">{t.speaker}</span>
                        {t.severity !== "safe" && <Badge variant={t.severity as any} size="sm">{t.severity}</Badge>}
                      </div>
                      <p className="mt-0.5 text-sm">{t.text}</p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Alerts Panel */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" /> Alerts
              </CardTitle>
            </CardHeader>
            <div className="max-h-[500px] overflow-y-auto space-y-2">
              {alerts.length === 0 ? (
                <div className="py-12 text-center">
                  <Shield className="mx-auto h-8 w-8 text-green-500" />
                  <p className="mt-2 text-sm text-muted-foreground">No alerts detected</p>
                  <p className="text-xs text-muted-foreground">All clear</p>
                </div>
              ) : (
                alerts.map((a, i) => (
                  <motion.div
                    key={a.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`rounded-lg p-3 border ${
                      a.severity === "critical" ? "bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800" :
                      "bg-orange-50 border-orange-200 dark:bg-orange-950/20 dark:border-orange-800"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={a.severity as any} size="sm">{a.severity}</Badge>
                      <span className="text-xs text-muted-foreground">{formatTime(a.time)}</span>
                    </div>
                    <p className="text-xs font-medium">{a.speaker}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{a.text}</p>
                    <div className="mt-2 flex gap-2">
                      <button className="rounded-md bg-red-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-red-700">Escalate</button>
                      <button className="rounded-md border px-2 py-1 text-[10px] font-semibold hover:bg-accent">Dismiss</button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
