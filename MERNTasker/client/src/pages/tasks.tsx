import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TaskCard } from "@/components/task-card";
import { TaskModal } from "@/components/task-modal";
import { SearchBar } from "@/components/search-bar";
import { FilterPanel, type FilterState } from "@/components/filter-panel";
import { AIAssistantPanel } from "@/components/ai-assistant-panel";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Task, InsertTask, UpdateTask } from "@shared/schema";

interface TasksPageProps {
  view?: "all" | "completed" | "my";
}

export default function TasksPage({ view = "my" }: TasksPageProps) {
  const { toast } = useToast();
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<FilterState>({
    status: "all",
    priority: "all",
  });

  const queryKey = ["/api/tasks", { search: searchQuery, ...filters, view }];

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey,
  });

  const createTaskMutation = useMutation({
    mutationFn: async (data: InsertTask) => {
      return await apiRequest("POST", "/api/tasks", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Task created",
        description: "Your task has been created successfully.",
      });
      setTaskModalOpen(false);
      setEditingTask(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateTask }) => {
      return await apiRequest("PATCH", `/api/tasks/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Task updated",
        description: "Your task has been updated successfully.",
      });
      setTaskModalOpen(false);
      setEditingTask(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/tasks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Task deleted",
        description: "Your task has been deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateSubtaskMutation = useMutation({
    mutationFn: async ({
      taskId,
      subtaskId,
      completed,
    }: {
      taskId: string;
      subtaskId: string;
      completed: boolean;
    }) => {
      return await apiRequest(
        "PATCH",
        `/api/tasks/${taskId}/subtasks/${subtaskId}`,
        { completed }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update subtask. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteSubtaskMutation = useMutation({
    mutationFn: async ({
      taskId,
      subtaskId,
    }: {
      taskId: string;
      subtaskId: string;
    }) => {
      return await apiRequest("DELETE", `/api/tasks/${taskId}/subtasks/${subtaskId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Subtask deleted",
        description: "Subtask has been deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete subtask. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleOpenNewTask = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleCloseModal = () => {
    setTaskModalOpen(false);
    setEditingTask(null);
  };

  const handleTaskSubmit = async (data: any) => {
    if (editingTask) {
      updateTaskMutation.mutate({ id: editingTask.id, data });
    } else {
      createTaskMutation.mutate(data);
    }
  };

  const handleToggleComplete = async (taskId: string, completed: boolean) => {
    updateTaskMutation.mutate({ id: taskId, data: { completed } });
  };

  const handleDeleteTask = async (taskId: string) => {
    if (confirm("Are you sure you want to delete this task?")) {
      deleteTaskMutation.mutate(taskId);
    }
  };

  const handleToggleSubtask = async (
    taskId: string,
    subtaskId: string,
    completed: boolean
  ) => {
    updateSubtaskMutation.mutate({ taskId, subtaskId, completed });
  };

  const handleDeleteSubtask = async (taskId: string, subtaskId: string) => {
    deleteSubtaskMutation.mutate({ taskId, subtaskId });
  };

  const handleGenerateSubtasks = async (
    title: string,
    description: string
  ): Promise<string[]> => {
    try {
      const result = await apiRequest("POST", "/api/ai/breakdown", {
        title,
        description,
      });
      return result.subtasks || [];
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate subtasks. Please try again.",
        variant: "destructive",
      });
      throw error;
    }
  };

  const handleSuggestPriority = async (
    title: string,
    dueDate?: Date
  ): Promise<string> => {
    try {
      const result = await apiRequest("POST", "/api/ai/priority", {
        title,
        dueDate: dueDate?.toISOString(),
      });
      return result.priority || "medium";
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to suggest priority. Please try again.",
        variant: "destructive",
      });
      throw error;
    }
  };

  const handleGenerateSummary = async (): Promise<string> => {
    try {
      const result = await apiRequest("POST", "/api/ai/summary", {});
      return result.summary || "";
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate summary. Please try again.",
        variant: "destructive",
      });
      throw error;
    }
  };

  const getPageTitle = () => {
    if (view === "completed") return "Completed Tasks";
    if (view === "all") return "All Tasks";
    return "My Tasks";
  };

  const filteredTasks = tasks.filter((task) => {
    if (view === "completed" && !task.completed) return false;
    if (view === "my" && task.completed) return false;
    return true;
  });

  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      <header className="flex items-center justify-between p-6 border-b">
        <h1 className="text-2xl font-semibold" data-testid="text-page-title">
          {getPageTitle()}
        </h1>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => setAiPanelOpen(true)}
            className="gap-2 hover-elevate active-elevate-2"
            data-testid="button-open-ai-assistant"
          >
            <Sparkles className="h-4 w-4" />
            AI Assistant
          </Button>
          <Button
            onClick={handleOpenNewTask}
            className="gap-2 hover-elevate active-elevate-2"
            data-testid="button-new-task"
          >
            <Plus className="h-4 w-4" />
            New Task
          </Button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-8 py-6">
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <SearchBar onSearch={setSearchQuery} />
            </div>

            <FilterPanel filters={filters} onFilterChange={setFilters} />

            <div className="space-y-4">
              {isLoading ? (
                <>
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-32 w-full" />
                  ))}
                </>
              ) : filteredTasks.length === 0 ? (
                <div className="text-center py-16" data-testid="empty-state">
                  <p className="text-muted-foreground text-lg mb-4">
                    {searchQuery || filters.status !== "all" || filters.priority !== "all"
                      ? "No tasks match your filters"
                      : "No tasks yet"}
                  </p>
                  {!searchQuery && filters.status === "all" && filters.priority === "all" && (
                    <Button
                      onClick={handleOpenNewTask}
                      variant="outline"
                      className="hover-elevate active-elevate-2"
                      data-testid="button-create-first-task"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Create your first task
                    </Button>
                  )}
                </div>
              ) : (
                <>
                  <div className="text-sm text-muted-foreground mb-2" data-testid="text-task-count">
                    {filteredTasks.length} {filteredTasks.length === 1 ? "task" : "tasks"}
                  </div>
                  {filteredTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onToggleComplete={handleToggleComplete}
                      onEdit={handleEditTask}
                      onDelete={handleDeleteTask}
                      onToggleSubtask={handleToggleSubtask}
                      onDeleteSubtask={handleDeleteSubtask}
                    />
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <TaskModal
        open={taskModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleTaskSubmit}
        task={editingTask}
        isLoading={createTaskMutation.isPending || updateTaskMutation.isPending}
      />

      <AIAssistantPanel
        open={aiPanelOpen}
        onClose={() => setAiPanelOpen(false)}
        onGenerateSubtasks={handleGenerateSubtasks}
        onSuggestPriority={handleSuggestPriority}
        onGenerateSummary={handleGenerateSummary}
      />
    </div>
  );
}
