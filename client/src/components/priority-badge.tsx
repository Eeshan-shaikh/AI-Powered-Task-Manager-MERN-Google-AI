import { Badge } from "@/components/ui/badge";
import { AlertCircle, ArrowUp, Minus } from "lucide-react";

type Priority = "low" | "medium" | "high";

interface PriorityBadgeProps {
  priority: Priority;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const config = {
    low: {
      label: "Low",
      icon: Minus,
      variant: "secondary" as const,
    },
    medium: {
      label: "Medium",
      icon: AlertCircle,
      variant: "default" as const,
    },
    high: {
      label: "High",
      icon: ArrowUp,
      variant: "destructive" as const,
    },
  };

  const { label, icon: Icon, variant } = config[priority];

  return (
    <Badge
      variant={variant}
      className="gap-1 text-xs px-2 py-1"
      data-testid={`badge-priority-${priority}`}
    >
      <Icon className="h-3 w-3" />
      {label}
    </Badge>
  );
}
