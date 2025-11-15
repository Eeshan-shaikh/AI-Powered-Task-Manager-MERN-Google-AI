import { Badge } from "@/components/ui/badge";
import { Calendar, AlertTriangle } from "lucide-react";
import { formatDistanceToNow, isPast, isToday, isTomorrow } from "date-fns";

interface DueDateBadgeProps {
  dueDate: Date | string;
}

export function DueDateBadge({ dueDate }: DueDateBadgeProps) {
  const date = typeof dueDate === "string" ? new Date(dueDate) : dueDate;
  
  const isOverdue = isPast(date) && !isToday(date);
  const isDueToday = isToday(date);
  const isDueTomorrow = isTomorrow(date);

  let label: string;
  let variant: "default" | "destructive" | "secondary" = "default";
  let Icon = Calendar;

  if (isOverdue) {
    label = "Overdue";
    variant = "destructive";
    Icon = AlertTriangle;
  } else if (isDueToday) {
    label = "Due Today";
    variant = "destructive";
    Icon = AlertTriangle;
  } else if (isDueTomorrow) {
    label = "Due Tomorrow";
    variant = "default";
  } else {
    label = `Due ${formatDistanceToNow(date, { addSuffix: true })}`;
    variant = "secondary";
  }

  return (
    <Badge
      variant={variant}
      className="gap-1 text-xs px-2 py-1"
      data-testid={`badge-due-date-${isOverdue ? 'overdue' : isDueToday ? 'today' : 'upcoming'}`}
    >
      <Icon className="h-3 w-3" />
      {label}
    </Badge>
  );
}
