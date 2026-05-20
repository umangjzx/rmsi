import { cn } from "@/lib/utils";
import { FileX, SearchX, AlertCircle } from "lucide-react";

interface EmptyStateProps {
  icon?: "empty" | "search" | "error";
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

const icons = {
  empty: FileX,
  search: SearchX,
  error: AlertCircle,
};

export default function EmptyState({ icon = "empty", title, description, action, className }: EmptyStateProps) {
  const Icon = icons[icon];
  return (
    <div className={cn("flex flex-col items-center justify-center py-16 px-4 text-center", className)}>
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <Icon className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
