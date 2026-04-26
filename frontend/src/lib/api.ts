// Typed API client — all fetch wrappers for Z4-LAB backend
// Base URL from env, fallback to localhost for dev

import type {
  AuthResponse,
  WaitlistRequest,
  WaitlistResponse,
  RobotModel,
  Job,
  JobScript,
  CreateJobRequest,
  CreditsResponse,
  ApiError,
} from "@/types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/v1";

// ── Core fetch helper ────────────────────────────────────────────
async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (!res.ok) {
    const err: ApiError = await res.json().catch(() => ({
      error: "Network error",
      code: "NETWORK_ERROR",
      detail: null,
    }));
    throw err;
  }
  return res.json();
}

// ── Health ───────────────────────────────────────────────────────
export async function getHealth() {
  return apiFetch<{ status: string; db: string; redis: string; runpod_env: string }>(
    "/health"
  );
}

// ── Waitlist ─────────────────────────────────────────────────────
export async function joinWaitlist(data: WaitlistRequest) {
  return apiFetch<WaitlistResponse>("/waitlist", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// ── Auth ─────────────────────────────────────────────────────────
export async function register(email: string, password: string, name: string) {
  return apiFetch<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, name }),
  });
}

export async function login(email: string, password: string) {
  return apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function getMe(token: string) {
  return apiFetch<AuthResponse["user"]>("/auth/me", {}, token);
}

// ── Models ───────────────────────────────────────────────────────
export async function uploadModel(file: File, token: string) {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_BASE}/models/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  if (!res.ok) throw await res.json();
  return res.json() as Promise<RobotModel>;
}

export async function getModels(token: string) {
  return apiFetch<{ models: RobotModel[] }>("/models", {}, token);
}

// ── Jobs ─────────────────────────────────────────────────────────
export async function createJob(data: CreateJobRequest, token: string) {
  return apiFetch<{ job_id: string; status: string; estimated_credits: number }>(
    "/jobs",
    { method: "POST", body: JSON.stringify(data) },
    token
  );
}

export async function getJob(jobId: string, token: string) {
  return apiFetch<Job>(`/jobs/${jobId}`, {}, token);
}

export async function getJobScript(jobId: string, token: string) {
  return apiFetch<JobScript>(`/jobs/${jobId}/script`, {}, token);
}

export async function approveJob(jobId: string, token: string) {
  return apiFetch<{ job_id: string; status: string; message: string }>(
    `/jobs/${jobId}/approve`,
    { method: "POST" },
    token
  );
}

export async function cancelJob(jobId: string, token: string) {
  return apiFetch<{ job_id: string; status: string }>(
    `/jobs/${jobId}/cancel`,
    { method: "POST" },
    token
  );
}

export async function getJobs(token: string) {
  return apiFetch<{ jobs: Job[]; total: number; page: number }>("/jobs", {}, token);
}

// ── Credits ──────────────────────────────────────────────────────
export async function getCredits(token: string) {
  return apiFetch<CreditsResponse>("/credits", {}, token);
}

// ── SSE helper (job streaming) ───────────────────────────────────
export function streamJobStatus(
  jobId: string,
  token: string,
  onUpdate: (job: Job) => void,
  onDone: () => void
) {
  const url = `${API_BASE}/jobs/${jobId}/status/stream`;
  const evtSource = new EventSource(`${url}?token=${token}`);
  evtSource.onmessage = (e) => {
    const job: Job = JSON.parse(e.data);
    onUpdate(job);
    if (job.status === "done" || job.status === "error") {
      evtSource.close();
      onDone();
    }
  };
  evtSource.onerror = () => {
    evtSource.close();
    onDone();
  };
  return () => evtSource.close(); // cleanup function
}
