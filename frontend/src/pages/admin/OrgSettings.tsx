import { useState } from "react";
import { motion } from "framer-motion";
import Card, { CardHeader, CardTitle } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Settings, Bell, Shield, Database, Save, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

export default function OrgSettings() {
  const [config, setConfig] = useState({
    org_name: "RMSI Demo Organisation",
    alert_email_enabled: true,
    critical_threshold: 0.85,
    high_threshold: 0.70,
    medium_threshold: 0.50,
    retention_days: 365,
    auto_escalate_critical: true,
    auto_escalate_high: false,
    summary_auto_generate: true,
  });

  const [keywords, setKeywords] = useState([
    { id: 1, word: "where do you live", category: "location" },
    { id: 2, word: "send me a photo", category: "grooming" },
    { id: 3, word: "meet privately", category: "grooming" },
    { id: 4, word: "don't tell anyone", category: "grooming" },
    { id: 5, word: "our secret", category: "grooming" },
  ]);
  const [newKeyword, setNewKeyword] = useState("");
  const [newCategory, setNewCategory] = useState("grooming");

  const handleSave = () => {
    toast.success("Settings saved successfully");
  };

  const addKeyword = () => {
    if (!newKeyword.trim()) return;
    setKeywords([...keywords, { id: Date.now(), word: newKeyword.trim(), category: newCategory }]);
    setNewKeyword("");
    toast.success("Keyword added");
  };

  const removeKeyword = (id: number) => {
    setKeywords(keywords.filter((k) => k.id !== id));
    toast.success("Keyword removed");
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">Organisation Settings</h1>
        <p className="text-sm text-muted-foreground">Configure notification rules, thresholds, and blocklists</p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* General Settings */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Settings className="h-5 w-5" /> General</CardTitle></CardHeader>
          <div className="space-y-4">
            <Input label="Organisation Name" value={config.org_name} onChange={(e) => setConfig({ ...config, org_name: e.target.value })} />
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div><p className="text-sm font-medium">Auto-generate summaries</p><p className="text-xs text-muted-foreground">Generate meeting summaries after each session</p></div>
              <button onClick={() => setConfig({ ...config, summary_auto_generate: !config.summary_auto_generate })} className={`relative h-6 w-11 rounded-full transition-colors ${config.summary_auto_generate ? "bg-primary" : "bg-muted"}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${config.summary_auto_generate ? "left-[22px]" : "left-0.5"}`} />
              </button>
            </div>
            <div>
              <label className="text-sm font-medium">Data Retention (days)</label>
              <input type="number" value={config.retention_days} onChange={(e) => setConfig({ ...config, retention_days: Number(e.target.value) })} className="mt-1 w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
            </div>
          </div>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5" /> Notifications</CardTitle></CardHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div><p className="text-sm font-medium">Email Alerts</p><p className="text-xs text-muted-foreground">Send email notifications for incidents</p></div>
              <button onClick={() => setConfig({ ...config, alert_email_enabled: !config.alert_email_enabled })} className={`relative h-6 w-11 rounded-full transition-colors ${config.alert_email_enabled ? "bg-primary" : "bg-muted"}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${config.alert_email_enabled ? "left-[22px]" : "left-0.5"}`} />
              </button>
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div><p className="text-sm font-medium">Auto-escalate CRITICAL</p><p className="text-xs text-muted-foreground">Automatically escalate critical incidents</p></div>
              <button onClick={() => setConfig({ ...config, auto_escalate_critical: !config.auto_escalate_critical })} className={`relative h-6 w-11 rounded-full transition-colors ${config.auto_escalate_critical ? "bg-primary" : "bg-muted"}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${config.auto_escalate_critical ? "left-[22px]" : "left-0.5"}`} />
              </button>
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div><p className="text-sm font-medium">Auto-escalate HIGH</p><p className="text-xs text-muted-foreground">Automatically escalate high severity incidents</p></div>
              <button onClick={() => setConfig({ ...config, auto_escalate_high: !config.auto_escalate_high })} className={`relative h-6 w-11 rounded-full transition-colors ${config.auto_escalate_high ? "bg-primary" : "bg-muted"}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${config.auto_escalate_high ? "left-[22px]" : "left-0.5"}`} />
              </button>
            </div>
          </div>
        </Card>

        {/* Severity Thresholds */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5" /> Severity Thresholds</CardTitle></CardHeader>
          <div className="space-y-4">
            {[
              { label: "Critical Threshold", key: "critical_threshold", color: "text-red-600" },
              { label: "High Threshold", key: "high_threshold", color: "text-orange-600" },
              { label: "Medium Threshold", key: "medium_threshold", color: "text-yellow-600" },
            ].map((item) => (
              <div key={item.key}>
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-sm font-medium ${item.color}`}>{item.label}</span>
                  <span className="text-sm font-mono">{(config as any)[item.key]}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={(config as any)[item.key]}
                  onChange={(e) => setConfig({ ...config, [item.key]: parseFloat(e.target.value) })}
                  className="w-full"
                />
              </div>
            ))}
          </div>
        </Card>

        {/* Keyword Blocklist */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Database className="h-5 w-5" /> Keyword Blocklist</CardTitle></CardHeader>
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add keyword or phrase..."
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addKeyword()}
                className="flex-1 rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="rounded-lg border bg-background px-3 py-2 text-sm outline-none">
                <option value="grooming">Grooming</option>
                <option value="sexual">Sexual</option>
                <option value="location">Location</option>
                <option value="flirtation">Flirtation</option>
              </select>
              <Button size="sm" onClick={addKeyword}><Plus className="h-4 w-4" /></Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {keywords.map((kw) => (
                <span key={kw.id} className="inline-flex items-center gap-1 rounded-full border bg-muted/50 px-3 py-1 text-xs">
                  <span className="capitalize text-muted-foreground">{kw.category}:</span> {kw.word}
                  <button onClick={() => removeKeyword(kw.id)} className="ml-1 rounded-full hover:bg-destructive/20 p-0.5"><Trash2 className="h-3 w-3 text-muted-foreground hover:text-destructive" /></button>
                </span>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave}><Save className="h-4 w-4" /> Save Settings</Button>
      </div>
    </div>
  );
}
