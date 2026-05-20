import { cn } from "@/lib/utils";

interface TableProps {
  children: React.ReactNode;
  className?: string;
}

export function Table({ children, className }: TableProps) {
  return (
    <div className="w-full overflow-auto rounded-lg border">
      <table className={cn("w-full text-sm", className)}>{children}</table>
    </div>
  );
}

export function TableHead({ children, className }: TableProps) {
  return <thead className={cn("border-b bg-muted/50", className)}>{children}</thead>;
}

export function TableBody({ children, className }: TableProps) {
  return <tbody className={cn("divide-y", className)}>{children}</tbody>;
}

export function TableRow({ children, className, onClick }: TableProps & { onClick?: () => void }) {
  return (
    <tr className={cn("transition-colors hover:bg-muted/30", onClick && "cursor-pointer", className)} onClick={onClick}>
      {children}
    </tr>
  );
}

export function TableHeaderCell({ children, className }: TableProps) {
  return <th className={cn("px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground", className)}>{children}</th>;
}

export function TableCell({ children, className }: TableProps) {
  return <td className={cn("px-4 py-3", className)}>{children}</td>;
}
