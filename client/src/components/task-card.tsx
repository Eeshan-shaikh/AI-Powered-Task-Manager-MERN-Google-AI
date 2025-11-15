import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ChevronDown, ChevronRight, Edit, Trash2, MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PriorityBadge } from "./priority-badge";
import { DueDateBadge } from "./due-date-badge";
import { SubtaskItem } from "./subtask-item";
import type { Task } from "@shared/schema";

interface TaskCardProps {
  task: Task;
  onToggleComplete: (taskId: string, completed: boolean) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string, completed: boolean) => void;
  onDeleteSubtask: (taskId: string, subtaskId: string) => void;
}

export function TaskCard({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
  onToggleSubtask,
  onDeleteSubtask,
}: TaskCardProps) {
  const [expanded, setExpanded] = useState(false);
  
  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
  const totalSubtasks = task.subtasks.length;
  const progress = totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0;

  return (
    <Card
      className="p-4 hover-elevate transition-shadow group"
      data-testid={`card-task-${task.id}`}
    >
      <div className="flex items-start gap-3">
        <Checkbox
          checked={task.completed}
          onCheckedChange={(checked) => onToggleComplete(task.id, checked as boolean)}
          className="mt-1 h-5 w-5"
          data-testid={`checkbox-task-${task.id}`}
        />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-3 mb-2">
            <h3
              className={`text-base font-medium ${
                task.completed ? "line-through text-muted-foreground" : "text-foreground"
              }`}
              data-testid={`text-task-title-${task.id}`}
            >
              {task.title}
            </h3>
            
            <div className="flex items-center gap-2">
              <PriorityBadge priority={task.priority as "low" | "medium" | "high"} />
              {task.dueDate && <DueDateBadge dueDate={task.dueDate} />}
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 hover-elevate active-elevate-2"
                    data-testid={`button-task-menu-${task.id}`}
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => onEdit(task)}
                    data-testid={`button-edit-task-${task.id}`}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onDelete(task.id)}
                    className="text-destructive"
                    data-testid={`button-delete-task-${task.id}`}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {task.description && (
            <p
              className={`text-sm mb-3 ${
                task.completed ? "text-muted-foreground" : "text-muted-foreground"
              }`}
              data-testid={`text-task-description-${task.id}`}
            >
              {task.description}
            </p>
          )}

          {totalSubtasks > 0 && (
            <>
              <div className="flex items-center gap-2 mb-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setExpanded(!expanded)}
                  className="h-7 px-2 hover-elevate active-elevate-2"
                  data-testid={`button-toggle-subtasks-${task.id}`}
                >
                  {expanded ? (
                    <ChevronDown className="h-4 w-4 mr-1" />
                  ) : (
                    <ChevronRight className="h-4 w-4 mr-1" />
                  )}
                  <span className="text-xs font-mono">
                    {completedSubtasks} of {totalSubtasks} completed
                  </span>
                </Button>
              </div>

              <Progress value={progress} className="h-1.5 mb-3" data-testid={`progress-subtasks-${task.id}`} />

              {expanded && (
                <div className="mt-3 pl-2 border-l-2 border-border space-y-1">
                  {task.subtasks.map((subtask) => (
                    <SubtaskItem
                      key={subtask.id}
                      subtask={subtask}
                      onToggle={(subtaskId, completed) =>
                        onToggleSubtask(task.id, subtaskId, completed)
                      }
                      onDelete={(subtaskId) => onDeleteSubtask(task.id, subtaskId)}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
