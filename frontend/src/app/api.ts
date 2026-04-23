/**
 * api.ts — Centralized API service for LabCast AI.
 *
 * Every backend call goes through here. Uses the standard
 * { success, data, message } envelope returned by FastAPI.
 */

const API_BASE = import.meta.env.VITE_API_URL ?? "";

// ─── Types ──────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T | null;
  message: string;
}

export interface LoginData {
  student_id: string;
  name: string;
  token: string;
}

export interface DashboardData {
  student_id: string;
  name: string;
  total_experiments: number;
  completed_experiments: number;
  completed_list: string[];
  current_experiment: string;
}

export interface StepInfo {
  title: string;
  details: string;
  warning: string;
}

export interface SessionState {
  student_id: string;
  name: string;
  experiment: string;
  step: number;
  progress: number;
  status: string;
}

export interface ChatResponseData {
  reply: string;
  state: SessionState;
}

export interface StateResponseData {
  state: SessionState;
  step_info: StepInfo;
}

export interface SelectResponseData {
  state: SessionState;
  step_info: StepInfo;
}

// ─── Helpers ────────────────────────────────────────────

function getToken(): string | null {
  return localStorage.getItem("labcast_token");
}

function authHeaders(): Record<string, string> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const url = `${API_BASE}${path}`;
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        ...authHeaders(),
        ...(options.headers as Record<string, string> | undefined),
      },
    });

    // Handle 401 — clear token and redirect to login
    if (res.status === 401) {
      localStorage.removeItem("labcast_token");
      localStorage.removeItem("labcast_user");
      window.location.href = "/";
      return { success: false, data: null, message: "Session expired" };
    }

    const json: ApiResponse<T> = await res.json();
    return json;
  } catch (err) {
    return {
      success: false,
      data: null,
      message: err instanceof Error ? err.message : "Network error",
    };
  }
}

// ─── Auth ───────────────────────────────────────────────

export async function apiLogin(
  studentId: string,
  password: string,
): Promise<ApiResponse<LoginData>> {
  return request<LoginData>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ student_id: studentId, password }),
  });
}

// ─── Dashboard ──────────────────────────────────────────

export async function getDashboard(): Promise<ApiResponse<DashboardData>> {
  return request<DashboardData>("/dashboard");
}

// ─── Experiments ────────────────────────────────────────

export async function getExperiments(): Promise<
  ApiResponse<{ experiments: string[] }>
> {
  return request<{ experiments: string[] }>("/experiments");
}

export async function selectExperiment(
  name: string,
  experiment: string,
): Promise<ApiResponse<SelectResponseData>> {
  return request<SelectResponseData>("/select", {
    method: "POST",
    body: JSON.stringify({ name, experiment }),
  });
}

// ─── Chat ───────────────────────────────────────────────

export async function sendChat(
  message: string,
): Promise<ApiResponse<ChatResponseData>> {
  return request<ChatResponseData>("/chat", {
    method: "POST",
    body: JSON.stringify({ message }),
  });
}

// ─── State ──────────────────────────────────────────────

export async function getState(): Promise<ApiResponse<StateResponseData>> {
  return request<StateResponseData>("/state");
}

// ─── Notes ──────────────────────────────────────────────

export async function getNotes(): Promise<
  ApiResponse<{ notes: string[] }>
> {
  return request<{ notes: string[] }>("/notes");
}

export async function saveNote(
  text: string,
): Promise<ApiResponse<{ notes: string[] }>> {
  return request<{ notes: string[] }>("/notes", {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

// ─── Reset ──────────────────────────────────────────────

export async function resetState(): Promise<ApiResponse<null>> {
  return request<null>("/reset", { method: "POST" });
}
