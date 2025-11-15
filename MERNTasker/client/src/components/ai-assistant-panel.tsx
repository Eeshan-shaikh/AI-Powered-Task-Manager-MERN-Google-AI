import { useState } from "react";
import { Sparkles, List, TrendingUp, FileText, Loader2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

interface AIAssistantPanelProps {
  open: boolean;
  onClose: () => void;
  onGenerateSubtasks?: (title: string, description: string) => Promise<string[]>;
  onSuggestPriority?: (title: string, dueDate?: Date) => Promise<string>;
  onGenerateSummary?: () => Promise<string>;
}

export function AIAssistantPanel({
  open,
  onClose,
  onGenerateSubtasks,
  onSuggestPriority,
  onGenerateSummary,
}: AIAssistantPanelProps) {
  const [activeFeature, setActiveFeature] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [priorityTitle, setPriorityTitle] = useState("");

  const handleBreakdown = async () => {
    if (!onGenerateSubtasks || !taskTitle.trim()) return;
    
    setLoading(true);
    setResult(null);
    try {
      const subtasks = await onGenerateSubtasks(taskTitle, taskDescription);
      setResult({ type: "subtasks", data: subtasks });
    } catch (error) {
      setResult({ type: "error", data: "Failed to generate subtasks" });
    } finally {
      setLoading(false);
    }
  };

  const handlePriority = async () => {
    if (!onSuggestPriority || !priorityTitle.trim()) return;
    
    setLoading(true);
    setResult(null);
    try {
      const priority = await onSuggestPriority(priorityTitle);
      setResult({ type: "priority", data: priority });
    } catch (error) {
      setResult({ type: "error", data: "Failed to suggest priority" });
    } finally {
      setLoading(false);
    }
  };

  const handleSummary = async () => {
    if (!onGenerateSummary) return;
    
    setLoading(true);
    setResult(null);
    try {
      const summary = await onGenerateSummary();
      setResult({ type: "summary", data: summary });
    } catch (error) {
      setResult({ type: "error", data: "Failed to generate summary" });
    } finally {
      setLoading(false);
    }
  };

  const resetFeature = () => {
    setActiveFeature(null);
    setResult(null);
    setTaskTitle("");
    setTaskDescription("");
    setPriorityTitle("");
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-96 overflow-y-auto" data-testid="panel-ai-assistant">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            AI Assistant
          </SheetTitle>
        </SheetHeader>

        {!activeFeature ? (
          <div className="space-y-4">
            <Card
              className="cursor-pointer hover-elevate transition-shadow"
              onClick={() => setActiveFeature("breakdown")}
              data-testid="card-ai-breakdown"
            >
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <List className="h-5 w-5" />
                  Task Breakdown
                </CardTitle>
                <CardDescription className="text-sm">
                  Break down complex tasks into manageable subtasks
                </CardDescription>
              </CardHeader>
            </Card>

            <Card
              className="cursor-pointer hover-elevate transition-shadow"
              onClick={() => setActiveFeature("priority")}
              data-testid="card-ai-priority"
            >
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Priority Suggestion
                </CardTitle>
                <CardDescription className="text-sm">
                  Get AI-powered priority recommendations
                </CardDescription>
              </CardHeader>
            </Card>

            <Card
              className="cursor-pointer hover-elevate transition-shadow"
              onClick={() => setActiveFeature("summary")}
              data-testid="card-ai-summary"
            >
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Daily Summary
                </CardTitle>
                <CardDescription className="text-sm">
                  Generate a summary of your tasks
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        ) : (
          <div className="space-y-4">
            <Button
              variant="ghost"
              onClick={resetFeature}
              className="mb-4 hover-elevate active-elevate-2"
              data-testid="button-back-ai"
            >
              ← Back
            </Button>

            {activeFeature === "breakdown" && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="task-title">Task Title</Label>
                  <Input
                    id="task-title"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="e.g., Build a website"
                    className="mt-2"
                    data-testid="input-ai-task-title"
                  />
                </div>
                <div>
                  <Label htmlFor="task-description">Task Description (Optional)</Label>
                  <Textarea
                    id="task-description"
                    value={taskDescription}
                    onChange={(e) => setTaskDescription(e.target.value)}
                    placeholder="Add more context..."
                    className="mt-2 h-24"
                    data-testid="input-ai-task-description"
                  />
                </div>
                <Button
                  onClick={handleBreakdown}
                  disabled={loading || !taskTitle.trim()}
                  className="w-full hover-elevate active-elevate-2"
                  data-testid="button-generate-breakdown"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    "Generate Subtasks"
                  )}
                </Button>
              </div>
            )}

            {activeFeature === "priority" && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="priority-title">Task Title</Label>
                  <Input
                    id="priority-title"
                    value={priorityTitle}
                    onChange={(e) => setPriorityTitle(e.target.value)}
                    placeholder="e.g., Fix critical bug"
                    className="mt-2"
                    data-testid="input-ai-priority-title"
                  />
                </div>
                <Button
                  onClick={handlePriority}
                  disabled={loading || !priorityTitle.trim()}
                  className="w-full hover-elevate active-elevate-2"
                  data-testid="button-generate-priority"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    "Suggest Priority"
                  )}
                </Button>
              </div>
            )}

            {activeFeature === "summary" && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Generate an AI summary of all your current tasks.
                </p>
                <Button
                  onClick={handleSummary}
                  disabled={loading}
                  className="w-full hover-elevate active-elevate-2"
                  data-testid="button-generate-summary"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    "Generate Summary"
                  )}
                </Button>
              </div>
            )}

            {result && (
              <Card className="mt-6" data-testid="card-ai-result">
                <CardHeader>
                  <CardTitle className="text-base">AI Response</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {result.type === "subtasks" && Array.isArray(result.data) && (
                    <div className="space-y-2">
                      {result.data.map((subtask: string, idx: number) => (
                        <div key={idx} className="flex items-start gap-2" data-testid={`ai-subtask-${idx}`}>
                          <Checkbox disabled defaultChecked={false} className="mt-1" />
                          <span className="text-sm flex-1">{subtask}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {result.type === "priority" && (
                    <div data-testid="ai-priority-result">
                      <p className="text-sm font-medium">Suggested Priority:</p>
                      <p className="text-base capitalize mt-1">{result.data}</p>
                    </div>
                  )}
                  {result.type === "summary" && (
                    <div className="text-sm leading-relaxed whitespace-pre-wrap" data-testid="ai-summary-result">
                      {result.data}
                    </div>
                  )}
                  {result.type === "error" && (
                    <div className="text-sm text-destructive" data-testid="ai-error-result">
                      {result.data}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
