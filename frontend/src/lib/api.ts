const API = "/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`${res.status}: ${body}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Profile ──────────────────────────────────────────
import type { Profile, ProfileUpdate } from "@/types";

export const profileApi = {
  get: () => request<Profile>("/profile"),
  update: (data: ProfileUpdate) =>
    request<Profile>("/profile", { method: "PUT", body: JSON.stringify(data) }),
};

// ── InBody ───────────────────────────────────────────
import type { InBodyLog, InBodyLogCreate } from "@/types";

export const inbodyApi = {
  list: (params?: { date_from?: string; date_to?: string }) => {
    const q = new URLSearchParams();
    if (params?.date_from) q.set("date_from", params.date_from);
    if (params?.date_to) q.set("date_to", params.date_to);
    const qs = q.toString();
    return request<InBodyLog[]>(`/inbody${qs ? `?${qs}` : ""}`);
  },
  create: (data: InBodyLogCreate) =>
    request<InBodyLog>("/inbody", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<InBodyLogCreate>) =>
    request<InBodyLog>(`/inbody/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) =>
    request<void>(`/inbody/${id}`, { method: "DELETE" }),
};

// ── Workouts ─────────────────────────────────────────
import type { WorkoutSet, WorkoutSetCreate } from "@/types";

export const workoutsApi = {
  list: (params?: { date_from?: string; date_to?: string; muscle_group?: string }) => {
    const q = new URLSearchParams();
    if (params?.date_from) q.set("date_from", params.date_from);
    if (params?.date_to) q.set("date_to", params.date_to);
    if (params?.muscle_group) q.set("muscle_group", params.muscle_group);
    const qs = q.toString();
    return request<WorkoutSet[]>(`/workouts${qs ? `?${qs}` : ""}`);
  },
  create: (data: WorkoutSetCreate) =>
    request<WorkoutSet>("/workouts", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<WorkoutSetCreate>) =>
    request<WorkoutSet>(`/workouts/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) =>
    request<void>(`/workouts/${id}`, { method: "DELETE" }),
};

// ── Chat SSE ─────────────────────────────────────────
export interface ChatSSECallbacks {
  onToken: (content: string) => void;
  onToolCall: (tool: string, input: Record<string, unknown>) => void;
  onToolResult: (tool: string, result: unknown) => void;
  onDone: (threadId: string, fullResponse: string) => void;
  onError: (error: string) => void;
}

export async function streamChat(
  message: string,
  threadId: string | undefined,
  callbacks: ChatSSECallbacks,
  signal?: AbortSignal,
) {
  const res = await fetch(`${API}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, thread_id: threadId }),
    signal,
  });

  if (!res.ok || !res.body) {
    callbacks.onError(`HTTP ${res.status}`);
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    let currentEvent = "";
    for (const line of lines) {
      if (line.startsWith("event: ")) {
        currentEvent = line.slice(7).trim();
      } else if (line.startsWith("data: ") && currentEvent) {
        const data = JSON.parse(line.slice(6));
        switch (currentEvent) {
          case "token":
            callbacks.onToken(data.content);
            break;
          case "tool_call":
            callbacks.onToolCall(data.tool, data.input);
            break;
          case "tool_result":
            callbacks.onToolResult(data.tool, data.result);
            break;
          case "done":
            callbacks.onDone(data.thread_id, data.full_response);
            break;
          case "error":
            callbacks.onError(data.error);
            break;
        }
        currentEvent = "";
      }
    }
  }
}
