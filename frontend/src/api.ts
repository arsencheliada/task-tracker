export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export type Status = "todo" | "in_progress" | "done";
export type Priority = "low" | "medium" | "high";

export type Task = {
  id: number;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  due_date: string | null;
  is_overdue: boolean;
  created_at: string;
  completed_at: string | null;
};

export type TaskInput = Partial<Pick<Task, "title" | "description" | "status" | "priority" | "due_date">>;
export type Stats = Record<Status, number>;
export type ValidationErrors = Partial<Record<keyof TaskInput, string[]>>;

export const STATUS_LABELS: Record<Status, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
};

export class ApiValidationError extends Error {
  constructor(public errors: ValidationErrors) {
    super("Validation failed");
  }
}

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_URL}/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (response.status === 400) throw new ApiValidationError(await response.json());
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.status === 204 ? (undefined as T) : response.json();
};

type Page<T> = { count: number; results: T[] };

export const api = {
  list: async (params: { status?: Status; search?: string }) => {
    const query = new URLSearchParams();
    if (params.status) query.set("status", params.status);
    if (params.search) query.set("search", params.search);
    return (await request<Page<Task>>(`/tasks?${query}`)).results;
  },
  stats: () => request<Stats>("/tasks/stats"),
  create: (data: TaskInput) => request<Task>("/tasks", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: TaskInput) =>
    request<Task>(`/tasks/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: number) => request<void>(`/tasks/${id}`, { method: "DELETE" }),
};
