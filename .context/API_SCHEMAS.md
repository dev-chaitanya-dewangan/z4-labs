# Z4-LAB API SCHEMAS — LLM REFERENCE

> All endpoints served from `http://localhost:8000/v1`
> Auth header: `Authorization: Bearer <jwt>` (except /auth/* and /health)
> Demo mode: No real RunPod/Firebase calls. RUNPOD_ENV=development in .env

---

## BASE TYPES (TypeScript)

```typescript
// Shared error envelope
interface ApiError {
  error: string;      // human-readable message
  code: string;       // machine-readable code e.g. "INSUFFICIENT_CREDITS"
  detail: string | null;
}

// Job state machine values
type JobStatus =
  | "queued"
  | "generating"
  | "awaiting_approval"
  | "training"
  | "done"
  | "error"
  | "cancelled";

// Robot type detected from URDF
type RobotType = "arm" | "legged" | "custom";

// GPU tier
type GpuTier = "3080" | "4090";
```

---

## 1. HEALTH

### GET /health
No auth required.

**Response 200:**
```json
{
  "status": "ok",
  "db": "ok",
  "redis": "ok",
  "runpod_env": "development"
}
```

---

## 2. WAITLIST

### POST /v1/waitlist
No auth required.

**Request body:**
```json
{
  "email": "string (valid email)",
  "name": "string (optional)"
}
```

**Response 200:**
```json
{
  "message": "You're on the list! We'll email you when Z4-LAB goes live.",
  "position": 42
}
```

**Response 409 (already registered):**
```json
{
  "error": "This email is already on the waitlist.",
  "code": "ALREADY_REGISTERED",
  "detail": null
}
```

---

## 3. AUTH (DEMO — Firebase in prod)

### POST /v1/auth/register
**Request:**
```json
{
  "email": "string",
  "password": "string (min 8 chars)",
  "name": "string"
}
```
**Response 200:**
```json
{
  "user": { "id": "string", "email": "string", "name": "string" },
  "token": "string (JWT)",
  "credits": 50
}
```

### POST /v1/auth/login
**Request:**
```json
{ "email": "string", "password": "string" }
```
**Response 200:**
```json
{
  "user": { "id": "string", "email": "string", "name": "string" },
  "token": "string (JWT)",
  "credits": 50
}
```

### GET /v1/auth/me
Requires auth header.
**Response 200:**
```json
{
  "id": "string",
  "email": "string",
  "name": "string",
  "credits": 247,
  "tier": "explorer" | "builder" | "engineer" | "beta",
  "created_at": "ISO8601"
}
```

---

## 4. ROBOT MODELS

### POST /v1/models/upload
Multipart form upload. Max 50MB.
**Form fields:** `file` (URDF or STEP file)

**Response 200:**
```json
{
  "model_id": "string",
  "name": "franka_panda.urdf",
  "format": "urdf" | "step",
  "file_size_mb": 1.2,
  "robot_type": "arm" | "legged" | "custom",
  "joints": [
    { "name": "panda_joint1", "type": "revolute", "lower": -2.8, "upper": 2.8 }
  ],
  "links": [{ "name": "panda_link0" }],
  "dof": 7,
  "detection_message": "I detected this as a 7-DOF arm robot. Does that look right?"
}
```

### GET /v1/models
**Response 200:**
```json
{
  "models": [
    { "model_id": "string", "name": "string", "format": "urdf", "dof": 7, "created_at": "ISO8601" }
  ]
}
```

### GET /v1/models/{model_id}
**Response 200:** Full model object same as upload response.

---

## 5. TRAINING JOBS

### POST /v1/jobs
**Request:**
```json
{
  "model_id": "string",
  "task_description": "Pick up the red cube and place it in the bin",
  "gpu_tier": "3080" | "4090"
}
```
**Response 200:**
```json
{
  "job_id": "string",
  "status": "queued",
  "estimated_credits": 45
}
```

### GET /v1/jobs/{job_id}
**Response 200:**
```json
{
  "job_id": "string",
  "status": "awaiting_approval",
  "progress": 35,
  "credits_used": 0,
  "estimated_remaining_credits": 45,
  "logs": ["[DRY RUN] Generating RL script...", "[DRY RUN] Script validated."],
  "runpod_pod_id": null,
  "created_at": "ISO8601",
  "completed_at": null
}
```

### GET /v1/jobs/{job_id}/script
**Response 200:**
```json
{
  "task_env": "# Python code string...",
  "rewards": "# Python code string...",
  "config_yaml": "# YAML string..."
}
```

### POST /v1/jobs/{job_id}/approve
No body required.
**Response 200:**
```json
{ "job_id": "string", "status": "training", "message": "Job approved and queued for GPU." }
```

### POST /v1/jobs/{job_id}/cancel
**Response 200:**
```json
{ "job_id": "string", "status": "cancelled" }
```

### GET /v1/jobs/{job_id}/status/stream
SSE endpoint. Each event = JSON job status object. Auto-closes on done/error.

### GET /v1/jobs
**Response 200:**
```json
{
  "jobs": [...],
  "total": 5,
  "page": 1
}
```

---

## 6. CREDITS

### GET /v1/credits
**Response 200:**
```json
{
  "balance": 247,
  "transactions": [
    { "amount": -45, "type": "debit", "description": "Job abc123 — Franka pick-place", "created_at": "ISO8601" },
    { "amount": 50, "type": "credit", "description": "Signup bonus", "created_at": "ISO8601" }
  ]
}
```

### POST /v1/credits/purchase
**Request:**
```json
{ "pack": "starter" | "standard" | "pro" | "studio" }
```
**Response 200:**
```json
{ "checkout_url": "https://razorpay.com/..." }
```

---

## DEMO MODE BEHAVIOR (RUNPOD_ENV=development)

When `RUNPOD_ENV=development`:
- POST /jobs → creates job, advances through states with 2s delays (no real RunPod)
- Every skipped RunPod call is logged with `[DRY RUN]` prefix
- POST /jobs/{id}/approve → advances to training → done after 10s
- All script content is pre-generated mock Python
- Firebase is not called — in-memory dict used for storage
- JWT tokens are HS256 signed with a local secret (not Firebase)

---

_Last updated: 2026-04-26 by Antigravity_
