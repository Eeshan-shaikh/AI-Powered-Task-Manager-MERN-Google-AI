import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertTaskSchema,
  updateTaskSchema,
  insertSubtaskSchema,
  updateSubtaskSchema,
} from "@shared/schema";
import { generateSubtasks, suggestPriority, generateDailySummary } from "./ai-service";

export async function registerRoutes(app: Express): Promise<Server> {
  // Task routes
  app.get("/api/tasks", async (req, res) => {
    try {
      const { search, status, priority, dueBefore, dueAfter, view } = req.query;

      const normalizedStatus = (!status || status === "all") ? undefined : (status as string);
      const normalizedPriority = (!priority || priority === "all") ? undefined : (priority as string);

      const tasks = await storage.getTasks({
        userId: "default-user",
        search: search as string,
        status: normalizedStatus,
        priority: normalizedPriority,
        dueBefore: dueBefore as string,
        dueAfter: dueAfter as string,
      });

      let filteredTasks = tasks;
      
      if (view === "completed") {
        filteredTasks = tasks.filter(t => t.completed);
      } else if (view === "my") {
        filteredTasks = tasks.filter(t => !t.completed);
      }

      res.json(filteredTasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ success: false, message: "Failed to fetch tasks" });
    }
  });

  app.get("/api/tasks/:id", async (req, res) => {
    try {
      const task = await storage.getTaskById(req.params.id);
      if (!task) {
        return res.status(404).json({ success: false, message: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      console.error("Error fetching task:", error);
      res.status(500).json({ success: false, message: "Failed to fetch task" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const validatedData = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(validatedData, "default-user");
      res.status(201).json(task);
    } catch (error: any) {
      console.error("Error creating task:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ success: false, message: "Invalid task data", errors: error.errors });
      }
      res.status(500).json({ success: false, message: "Failed to create task" });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const validatedData = updateTaskSchema.parse(req.body);
      const task = await storage.updateTask(req.params.id, validatedData);
      
      if (!task) {
        return res.status(404).json({ success: false, message: "Task not found" });
      }
      
      res.json(task);
    } catch (error: any) {
      console.error("Error updating task:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ success: false, message: "Invalid task data", errors: error.errors });
      }
      res.status(500).json({ success: false, message: "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTask(req.params.id);
      
      if (!deleted) {
        return res.status(404).json({ success: false, message: "Task not found" });
      }
      
      res.json({ success: true, message: "Task deleted" });
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(500).json({ success: false, message: "Failed to delete task" });
    }
  });

  // Subtask routes
  app.post("/api/tasks/:taskId/subtasks", async (req, res) => {
    try {
      const validatedData = insertSubtaskSchema.parse(req.body);
      const task = await storage.addSubtask(req.params.taskId, validatedData);
      
      if (!task) {
        return res.status(404).json({ success: false, message: "Task not found" });
      }
      
      res.status(201).json(task);
    } catch (error: any) {
      console.error("Error adding subtask:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ success: false, message: "Invalid subtask data", errors: error.errors });
      }
      res.status(500).json({ success: false, message: "Failed to add subtask" });
    }
  });

  app.patch("/api/tasks/:taskId/subtasks/:subtaskId", async (req, res) => {
    try {
      const validatedData = updateSubtaskSchema.parse(req.body);
      const task = await storage.updateSubtask(
        req.params.taskId,
        req.params.subtaskId,
        validatedData
      );
      
      if (!task) {
        return res.status(404).json({ success: false, message: "Task or subtask not found" });
      }
      
      res.json(task);
    } catch (error: any) {
      console.error("Error updating subtask:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ success: false, message: "Invalid subtask data", errors: error.errors });
      }
      res.status(500).json({ success: false, message: "Failed to update subtask" });
    }
  });

  app.delete("/api/tasks/:taskId/subtasks/:subtaskId", async (req, res) => {
    try {
      const task = await storage.deleteSubtask(
        req.params.taskId,
        req.params.subtaskId
      );
      
      if (!task) {
        return res.status(404).json({ success: false, message: "Task or subtask not found" });
      }
      
      res.json(task);
    } catch (error) {
      console.error("Error deleting subtask:", error);
      res.status(500).json({ success: false, message: "Failed to delete subtask" });
    }
  });

  // AI routes
  app.post("/api/ai/breakdown", async (req, res) => {
    try {
      const { title, description } = req.body;
      
      if (!title) {
        return res.status(400).json({ success: false, message: "Title is required" });
      }
      
      const subtasks = await generateSubtasks(title, description);
      res.json({ subtasks });
    } catch (error: any) {
      console.error("Error generating subtasks:", error);
      const message = error.message || "Failed to generate subtasks";
      res.status(503).json({ success: false, message });
    }
  });

  app.post("/api/ai/priority", async (req, res) => {
    try {
      const { title, dueDate } = req.body;
      
      if (!title) {
        return res.status(400).json({ success: false, message: "Title is required" });
      }
      
      const priority = await suggestPriority(
        title,
        dueDate ? new Date(dueDate) : undefined
      );
      res.json({ priority });
    } catch (error: any) {
      console.error("Error suggesting priority:", error);
      const message = error.message || "Failed to suggest priority";
      res.status(503).json({ success: false, message });
    }
  });

  app.post("/api/ai/summary", async (req, res) => {
    try {
      const tasks = await storage.getTasks({ userId: "default-user" });
      const summary = await generateDailySummary(tasks);
      res.json({ summary });
    } catch (error: any) {
      console.error("Error generating summary:", error);
      const message = error.message || "Failed to generate summary";
      res.status(503).json({ success: false, message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
