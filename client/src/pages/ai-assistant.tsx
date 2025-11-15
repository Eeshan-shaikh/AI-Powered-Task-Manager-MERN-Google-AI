import { Sparkles } from "lucide-react";

export default function AIAssistantPage() {
  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      <header className="flex items-center justify-between p-6 border-b">
        <h1 className="text-2xl font-semibold flex items-center gap-2" data-testid="text-page-title">
          <Sparkles className="h-6 w-6" />
          AI Assistant
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-8 py-6">
          <p className="text-muted-foreground">
            Use the AI Assistant button in the header to access AI features.
          </p>
        </div>
      </div>
    </div>
  );
}
