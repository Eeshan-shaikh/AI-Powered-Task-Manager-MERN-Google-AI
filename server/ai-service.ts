import { GoogleGenAI } from "@google/genai";

// DON'T DELETE THIS COMMENT
// Using Gemini AI integration blueprint
// Note that the newest Gemini model series is "gemini-2.5-flash" or "gemini-2.5-pro"

const apiKey = process.env.GEMINI_API_KEY || "";

if (!apiKey) {
  console.warn("GEMINI_API_KEY not set. AI features will not work.");
}

function getAIClient(): GoogleGenAI {
  if (!apiKey) {
    throw new Error("AI service not configured. Please set GEMINI_API_KEY.");
  }
  return new GoogleGenAI({ apiKey });
}

export async function generateSubtasks(
  title: string,
  description?: string
): Promise<string[]> {
  const ai = getAIClient();

  const prompt = `You are a task management AI assistant. Break down the following task into 3-5 actionable subtasks.

Task Title: ${title}
${description ? `Description: ${description}` : ""}

Return ONLY a JSON array of subtask strings (no explanations, no markdown, just the array). Example format:
["Subtask 1", "Subtask 2", "Subtask 3"]`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "array",
          items: {
            type: "string",
          },
        },
      },
      contents: prompt,
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from AI");
    }

    const subtasks = JSON.parse(text);
    return Array.isArray(subtasks) ? subtasks : [];
  } catch (error) {
    console.error("Error generating subtasks:", error);
    throw new Error("Failed to generate subtasks");
  }
}

export async function suggestPriority(
  title: string,
  dueDate?: Date
): Promise<string> {
  const ai = getAIClient();

  const dueDateInfo = dueDate
    ? `Due Date: ${dueDate.toISOString()}`
    : "No due date set";

  const prompt = `You are a task management AI assistant. Suggest a priority level (low, medium, or high) for this task.

Task: ${title}
${dueDateInfo}

Consider:
- Tasks with near due dates should be higher priority
- Tasks with urgent keywords (fix, critical, urgent, asap) should be high priority
- General maintenance or improvement tasks should be low-medium priority

Return ONLY a JSON object with the priority. Example format:
{"priority": "high"}

Valid values: "low", "medium", "high"`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            priority: {
              type: "string",
              enum: ["low", "medium", "high"],
            },
          },
          required: ["priority"],
        },
      },
      contents: prompt,
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from AI");
    }

    const result = JSON.parse(text);
    return result.priority || "medium";
  } catch (error) {
    console.error("Error suggesting priority:", error);
    throw new Error("Failed to suggest priority");
  }
}

export async function generateDailySummary(tasks: any[]): Promise<string> {
  const ai = getAIClient();

  const tasksInfo = tasks
    .slice(0, 20)
    .map((task, idx) => {
      const subtaskInfo = task.subtasks?.length
        ? `(${task.subtasks.filter((s: any) => s.completed).length}/${task.subtasks.length} subtasks done)`
        : "";
      return `${idx + 1}. ${task.title} - ${task.status} - Priority: ${task.priority} ${subtaskInfo}`;
    })
    .join("\n");

  const prompt = `You are a task management AI assistant. Generate a brief, encouraging daily summary of the user's tasks.

Current Tasks:
${tasksInfo}

Provide:
1. A brief overview of task status
2. Highlight any urgent or high-priority items
3. Acknowledge completed work
4. Give a motivating suggestion for the day

Keep it concise (3-4 sentences) and encouraging.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text || "Unable to generate summary at this time.";
  } catch (error) {
    console.error("Error generating summary:", error);
    throw new Error("Failed to generate daily summary");
  }
}
