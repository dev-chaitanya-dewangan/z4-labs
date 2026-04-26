// Shared TypeScript types for Z4-LAB

export type JobStatus =
  | "queued"
  | "generating"
  | "awaiting_approval"
  | "training"
  | "done"
  | "error"
  | "cancelled";

export type RobotType = "arm" | "legged" | "custom";
export type GpuTier = "3080" | "4090";
export type UserTier = "explorer" | "builder" | "engineer" | "beta";

export interface ApiError {
  error: string;
  code: string;
  detail: string | null;
}

export interface User {
  id: string;
  email: string;
  name: string;
  credits: number;
  tier: UserTier;
  created_at: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  credits: number;
}

export interface RobotJoint {
  name: string;
  type: string;
  lower: number;
  upper: number;
}

export interface RobotLink {
  name: string;
}

export interface RobotModel {
  model_id: string;
  name: string;
  format: "urdf" | "step";
  file_size_mb: number;
  robot_type: RobotType;
  joints: RobotJoint[];
  links: RobotLink[];
  dof: number;
  detection_message: string;
  created_at?: string;
}

export interface Job {
  job_id: string;
  status: JobStatus;
  progress: number;
  credits_used: number;
  estimated_remaining_credits: number;
  logs: string[];
  runpod_pod_id: string | null;
  created_at: string;
  completed_at: string | null;
  model_id?: string;
  task_description?: string;
}

export interface JobScript {
  task_env: string;
  rewards: string;
  config_yaml: string;
}

export interface CreateJobRequest {
  model_id: string;
  task_description: string;
  gpu_tier: GpuTier;
}

export interface WaitlistRequest {
  email: string;
  name?: string;
}

export interface WaitlistResponse {
  message: string;
  position: number;
}

export interface CreditTransaction {
  amount: number;
  type: "credit" | "debit";
  description: string;
  created_at: string;
}

export interface CreditsResponse {
  balance: number;
  transactions: CreditTransaction[];
}
