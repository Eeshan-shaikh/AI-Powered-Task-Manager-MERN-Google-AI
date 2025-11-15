import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import type { Subtask } from "@shared/schema";

interface SubtaskItemProps {
  subtask: Subtask;
  onToggle: (subtaskId: string, completed: boolean) => void;
  onDelete: (subtaskId: string) => void;
}

export function SubtaskItem({ subtask, onToggle, onDelete }: SubtaskItemProps) {
  return (
    <div
      className="flex items-center gap-3 py-2 px-4 hover-elevate rounded-md"
      data-testid={`subtask-item-${subtask.id}`}
    >
      <Checkbox
        checked={subtask.completed}
        onCheckedChange={(checked) => onToggle(subtask.id, checked as boolean)}
        className="h-4 w-4"
        data-testid={`checkbox-subtask-${subtask.id}`}
      />
      <span
        className={`flex-1 text-sm ${
          subtask.completed
            ? "line-through text-muted-foreground"
            : "text-foreground"
        }`}
        data-testid={`text-subtask-title-${subtask.id}`}
      >
        {subtask.title}
      </span>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onDelete(subtask.id)}
        className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity hover-elevate active-elevate-2"
        data-testid={`button-delete-subtask-${subtask.id}`}
      >
        <Trash2 className="h-3 w-3" />
      </Button>
    </div>
  );
}
