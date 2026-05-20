import { cn } from "@/lib/utils";

interface BadgeProps {
  variant?: "critical" | "high" | "medium" | "low" | "safe" | "default" | "outline";
  size?: "sm" | "md";
  children: React.ReactNode;
  className?: string;
}

const badgeVariants: Record<string, string> = {
  critical: "severity-critical",
  high: "severity-high",
  medium: "severity-medium",
  low: "severity-low",
  safe: "severity-safe",
  default: "bg-muted text-muted-foreground",
  outline: "border border-border text-foreground",
};

export default function Badge({ variant = "default", size = "sm", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium",
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm",
        badgeVariants[variant] || badgeVariants.default,
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    completed: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    cancelled: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
    pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    confirmed: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    dismissed: "bg-gray-100 text-gray-600 dark:bg-gray-900/30 dark:text-gray-400",
    escalated: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    resolved: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    recording: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", colors[status.toLowerCase()] || colors.pending)}>
      {status}
    </span>
  );
}
