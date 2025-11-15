import {
  type User,
  type InsertUser,
  type Task,
  type InsertTask,
  type UpdateTask,
  type Subtask,
  type InsertSubtask,
  type UpdateSubtask,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getTasks(filters?: {
    userId?: string;
    search?: string;
    status?: string;
    priority?: string;
    dueBefore?: string;
    dueAfter?: string;
  }): Promise<Task[]>;
  getTaskById(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask, userId: string): Promise<Task>;
  updateTask(id: string, updates: UpdateTask): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;
  addSubtask(taskId: string, subtask: InsertSubtask): Promise<Task | undefined>;
  updateSubtask(
    taskId: string,
    subtaskId: string,
    updates: UpdateSubtask
  ): Promise<Task | undefined>;
  deleteSubtask(taskId: string, subtaskId: string): Promise<Task | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private tasks: Map<string, Task>;

  constructor() {
    this.users = new Map();
    this.tasks = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getTasks(filters?: {
    userId?: string;
    search?: string;
    status?: string;
    priority?: string;
    dueBefore?: string;
    dueAfter?: string;
  }): Promise<Task[]> {
    let tasks = Array.from(this.tasks.values());

    if (filters) {
      if (filters.userId) {
        tasks = tasks.filter((task) => task.userId === filters.userId);
      }

      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        tasks = tasks.filter(
          (task) =>
            task.title.toLowerCase().includes(searchLower) ||
            task.description?.toLowerCase().includes(searchLower)
        );
      }

      if (filters.status) {
        tasks = tasks.filter((task) => task.status === filters.status);
      }

      if (filters.priority) {
        tasks = tasks.filter((task) => task.priority === filters.priority);
      }

      if (filters.dueBefore) {
        const beforeDate = new Date(filters.dueBefore);
        tasks = tasks.filter(
          (task) => task.dueDate && new Date(task.dueDate) <= beforeDate
        );
      }

      if (filters.dueAfter) {
        const afterDate = new Date(filters.dueAfter);
        tasks = tasks.filter(
          (task) => task.dueDate && new Date(task.dueDate) >= afterDate
        );
      }
    }

    return tasks.sort((a, b) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  async getTaskById(id: string): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async createTask(insertTask: InsertTask, userId: string): Promise<Task> {
    const id = randomUUID();
    const now = new Date();
    
    const subtasksWithIds = (insertTask.subtasks || []).map((subtask) => ({
      id: subtask.id || randomUUID(),
      title: subtask.title,
      completed: subtask.completed || false,
    }));
    
    const task: Task = {
      id,
      userId,
      title: insertTask.title,
      description: insertTask.description || null,
      status: insertTask.status || "todo",
      priority: insertTask.priority || "medium",
      dueDate: insertTask.dueDate ? new Date(insertTask.dueDate as any) : null,
      subtasks: subtasksWithIds,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };
    this.tasks.set(id, task);
    return task;
  }

  async updateTask(id: string, updates: UpdateTask): Promise<Task | undefined> {
    const task = this.tasks.get(id);
    if (!task) return undefined;

    let finalSubtasks = task.subtasks;
    if (updates.subtasks !== undefined) {
      finalSubtasks = updates.subtasks.map((subtask) => ({
        id: subtask.id || randomUUID(),
        title: subtask.title,
        completed: subtask.completed !== undefined ? subtask.completed : false,
      }));
    }

    const updatedTask: Task = {
      ...task,
      title: updates.title !== undefined ? updates.title : task.title,
      description: updates.description !== undefined ? updates.description : task.description,
      status: updates.status !== undefined ? updates.status : task.status,
      priority: updates.priority !== undefined ? updates.priority : task.priority,
      dueDate: updates.dueDate !== undefined 
        ? (updates.dueDate ? new Date(updates.dueDate as any) : null)
        : task.dueDate,
      subtasks: finalSubtasks,
      completed: updates.completed !== undefined ? updates.completed : task.completed,
      updatedAt: new Date(),
    };

    this.tasks.set(id, updatedTask);
    return updatedTask;
  }

  async deleteTask(id: string): Promise<boolean> {
    return this.tasks.delete(id);
  }

  async addSubtask(
    taskId: string,
    subtaskData: InsertSubtask
  ): Promise<Task | undefined> {
    const task = this.tasks.get(taskId);
    if (!task) return undefined;

    const newSubtask: Subtask = {
      id: randomUUID(),
      title: subtaskData.title,
      completed: false,
    };

    const updatedTask: Task = {
      ...task,
      subtasks: [...task.subtasks, newSubtask],
      updatedAt: new Date(),
    };

    this.tasks.set(taskId, updatedTask);
    return updatedTask;
  }

  async updateSubtask(
    taskId: string,
    subtaskId: string,
    updates: UpdateSubtask
  ): Promise<Task | undefined> {
    const task = this.tasks.get(taskId);
    if (!task) return undefined;

    const updatedSubtasks = task.subtasks.map((subtask) =>
      subtask.id === subtaskId ? { ...subtask, ...updates } : subtask
    );

    const updatedTask: Task = {
      ...task,
      subtasks: updatedSubtasks,
      updatedAt: new Date(),
    };

    this.tasks.set(taskId, updatedTask);
    return updatedTask;
  }

  async deleteSubtask(
    taskId: string,
    subtaskId: string
  ): Promise<Task | undefined> {
    const task = this.tasks.get(taskId);
    if (!task) return undefined;

    const updatedSubtasks = task.subtasks.filter(
      (subtask) => subtask.id !== subtaskId
    );

    const updatedTask: Task = {
      ...task,
      subtasks: updatedSubtasks,
      updatedAt: new Date(),
    };

    this.tasks.set(taskId, updatedTask);
    return updatedTask;
  }
}

export const storage = new MemStorage();
