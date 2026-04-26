# Z4S — MVP Product & Technical Specification

> **Codename:** Z4S  
> **Tagline:** *Train any robot. No PhD required.*  
> **Stack:** Next.js 14 · shadcn/ui · Python FastAPI · RunPod API  
> **Build Mode:** Solo developer · antigravity-assisted  
> **Design Language:** Mono fonts · minimal dark · terminal-clean aesthetic  
> **Status:** Pre-MVP · waitlist phase  
> **Launch Goal:** 10 paying beta users in 60 days  
> **Primary User:** Students and hobbyists — zero prior robotics knowledge required  
> **Beta Pricing:** Heavy discount (50–70% off) for first 10 users  
> **Acquisition Channel:** Reddit robotics/ROS communities — primary

---

## 0. NORTH STAR

One sentence: Z4S lets a student or startup upload a URDF or STEP robot model, describe a task in plain English, review the AI-generated RL training script, and launch GPU training on RunPod — without knowing what Isaac Lab is.

The product exists at the intersection of three things most platforms refuse to combine: **accessible AI**, **serious simulation infrastructure**, and **zero local hardware requirement**.

---

## 1. TARGET USER

### Primary — The Zero-to-Robot Student
Students, hobbyists, self-taught builders. Has seen a robot arm on YouTube and wants to train one. Has never written a URDF, never heard of Isaac Lab, doesn't know what PPO stands for. Motivated entirely by the outcome — a robot that does something — not the process. This is the person the entire UX is designed around. Every label, every tooltip, every error message must assume they know nothing about RL.

**What they have:** Curiosity, a laptop, time, a robot model they found on GitHub or downloaded from a manufacturer page.  
**What they don't have:** A GPU workstation, simulation software, any robotics engineering background.  
**What they fear:** Breaking something, wasting money, being judged for not knowing enough.  
**What unlocks them:** A single working demo they can show someone.

### Secondary — The Time-Constrained Tinkerer
Junior robotics engineers or hobbyists who have dabbled in ROS or simulation but never completed a full RL training pipeline. Knows enough to be dangerous but lacks the patience for boilerplate. Uses Z4-LAB to skip the 80% setup work and get to the interesting 20%.

### Not targeted at MVP
Enterprise robotics teams, production manufacturers, anyone who already has Isaac Sim set up locally. They don't need this. Don't market to them.

---

## 2. MVP SCOPE — WHAT WE ARE BUILDING

### In Scope (V1)
- Landing page with waitlist + signup
- Three-panel app: sidebar / chat / 3D viewport
- URDF file upload + XML joint parser (browser-side, chunked for large files)
- STEP file upload with chunked read + procedural 3D preview
- Three.js 3D model viewer with shadcn-styled joint tree
- Chat panel: Claude via OpenRouter → generates RL script
- Approval gate: user reviews generated Python before any GPU runs
- RunPod API integration: spin up / terminate containers programmatically
- Training job state machine: queued → generating → awaiting_approval → training → done → error
- Credit system: credits consumed only after user approval
- Policy export: .onnx + .pt download when training completes
- Minimal auth: email + password, JWT, no OAuth at V1

### Out of Scope (V1 — post-MVP)
- WebRTC live viewport from Isaac Sim (complex, defer to V2)
- ROS2 deployment node auto-generation (V2)
- Multi-agent / swarm training (V2)
- Team seats and organization accounts (V2)
- Mobile UI (desktop-first, V1)

---

## 3. SUPPORTED ROBOT MODELS AT LAUNCH

Three robot categories at V1. Each has a dedicated prompt system in the AI layer — the system prompt Claude receives is tailored to the robot's morphology so the generated reward functions and observation spaces are appropriate.

| Model | Format | Category | DOF | Notes |
|---|---|---|---|---|
| Franka Emika Panda | STEP + URDF | Arm manipulator | 7 | Most documented research arm globally. URDF available from official repo. |
| AgileX NERO | URDF | Arm manipulator | 6 | Accessible arm for students. URDF from AgileX GitHub. |
| Octapedal (custom) | URDF | Legged walker | 16–24 | 8-legged locomotion robot. User uploads their own URDF. Z4S provides the legged locomotion prompt template. |
| Custom URDF | URDF | Any | Any | User-supplied URDF. AI generates scripts based on parsed joint data. No morphology assumptions. |

### Octapedal — Special Considerations

An octapedal robot has 8 legs, typically 2–3 joints per leg, giving 16–24 DOF. This is fundamentally different from an arm manipulator. The RL task is locomotion (stable forward walking) rather than manipulation (pick-place). The generated Isaac Lab environment must implement a locomotion task with terrain, a velocity tracking reward, energy penalty, and stability terms.

The AI prompt for octapedal robots uses a separate system prompt template called `LOCOMOTION_PROMPT` which instructs Claude on the correct observation space (base velocity, joint positions, contact flags, gravity vector), action space (joint torques), and reward structure for legged locomotion.

The 3D viewer for the octapedal robot shows a procedural 8-legged structure built from the parsed URDF joints. If the user is designing their own octapedal in Fusion 360, they export the URDF from the F3D file using the Fusion 360 URDF Exporter plugin — this workflow is documented in the onboarding tooltip.

### STEP vs URDF — What Users See

URDF gives a fully parsed joint tree with actual DOF counts, limits, and link names. The 3D viewer builds a precise procedural model.

STEP files give a procedural approximation — the viewer renders a representative arm shape but cannot reconstruct exact link geometry from STEP alone. A clear banner in the viewer reads: `"3D preview is approximate for STEP files. Joint data extracted from entity structure."` This sets honest expectations.

UR series added in V1.1 once the parser is validated with Franka and NERO.

---

## 4. RUNPOD COST PROTECTION — CRITICAL

### The Problem
RunPod charges per GPU-second. A misconfigured training loop or a crash that doesn't terminate the container will burn credits silently.

### Protection Strategy (mandatory for MVP)

**Hard timeout per job.** Every RunPod container is spawned with a maximum wall-clock time. RTX 3080 tier: 2 hours. RTX 4090 tier: 4 hours. If the job has not completed, the container is force-terminated and the user is notified. Credits for unused time are refunded.

**Dry-run mode (default in testing).** When `RUNPOD_ENV=development` is set in the environment, the backend does not call the RunPod API. It simulates the state machine with fake delays and returns a mock policy file. No GPU is consumed during development and QA. This flag must be manually switched to `production` and requires a second confirmation step — a deliberate friction to prevent accidental billing.

**Credit pre-check.** Before any RunPod call is made, the backend verifies the user has sufficient credits. If not, the job is rejected before the container is even requested.

**Container health polling.** The backend polls the RunPod job status every 60 seconds. If the container reports an error state or goes unreachable, it is terminated immediately rather than left running.

**Minimum credit lock.** Users cannot start a training job if their balance would fall below 5 credits after the job's estimated cost. This prevents a zero-balance scenario mid-training.

**Alert on anomaly.** If a single job consumes more than 150% of its estimated credits, a webhook fires to the developer's Slack/Discord with the job ID and details for manual review.

---

## 5. 60-DAY BETA STRATEGY — 10 PAYING USERS

### The Goal
10 paying beta users within 60 days of first public post. Not free users. Not waitlist signups. Paying — even at heavy discount — because a paying user gives you signal that the product solves a real problem. A free user gives you nothing except a number.

### Why Reddit is the Right Channel

The r/robotics, r/ROS, r/reinforcementlearning, and r/MachineLearning communities collectively have millions of members with direct overlap with your target user. Critically: Reddit rewards genuine contribution, not advertising. You cannot post "sign up for my product." You can post something genuinely useful — a technical writeup, a demo video, a tutorial — and mention Z4-LAB as the thing that made it possible.

The approach that works on Reddit for technical products is called **demonstration posting**. You train a real robot policy using Z4S, record a screen capture of the entire flow (upload → chat → approve → train → result), and post it as a showcase with a full technical breakdown. The post title is never about the product — it is about the result: *"Trained a Franka arm pick-place policy in 3.5 hours without writing a single line of RL code — here's exactly how it works."*

### 60-Day Calendar

**Days 1–14: Build the demo asset.**
Before posting anywhere, create the hero demo. Train the Franka arm or AgileX NERO on a pick-place task using Z4S in development mode. Record a clean 3–4 minute screen capture: URDF upload, the AI generating the script, the approval gate, the mock training simulation, the policy download. Add minimal text overlay labels. Upload to YouTube unlisted. This video is your single most important asset.

**Days 15–21: First Reddit post.**
Post to r/robotics with a genuine technical writeup. Title focused on the result, not the product. Body explains the problem (RL environment setup is painful), shows the solution, links the video, mentions Z4S as the platform. Do not make the post an advertisement. Answer every comment. Pin the thread mentally — check it every 3 hours for 48 hours.

**Days 22–35: Follow-up posts in adjacent communities.**
r/learnmachinelearning — angle on "how I learned RL by training a real robot." r/AskRobotics — answer questions about Isaac Lab and mention Z4S as a shortcut. r/3Dprinting — angle on octapedal robot design + simulation. Each post is tailored to the community, not copy-pasted.

**Days 36–50: DM the engaged commenters.**
Anyone who comments substantively on your posts or asks detailed questions is a potential beta user. Send a direct message: "I'm running a private beta with 10 spots at 60% off. You seemed genuinely interested — want in?" This is not spam. It is a relevant offer to someone who already expressed interest. Expected conversion: 1 in 4 engaged commenters.

**Days 51–60: Close the 10.**
Follow up with anyone who expressed interest but didn't convert. Offer a 20-minute personal onboarding call — this is the highest-converting move at early stage. Walk them through their specific robot model. They don't need to figure anything out themselves.

### Beta Pricing — The First 10

Heavy discount is correct for beta users for three reasons: they are accepting product risk, they are giving you feedback that shapes V1, and they are your first social proof. The beta price should feel like a steal but still require a credit card — free users don't show up.

**Beta tier — first 10 users only:**
- ₹299/month (regular price will be ₹999/month — 70% off)
- 300 credits per month (same as Builder tier)
- RTX 3080 + RTX 4090 GPU access
- Direct WhatsApp/Telegram access to the founder for support
- Locked in for 6 months at beta price regardless of future pricing changes
- "Beta Founder" badge on their profile (visible in the UI — social signal)
- Listed by first name in the public "Beta Founders" section of the landing page (with permission)

The locked price and founder badge are the two things that make this feel exclusive and worth acting on now rather than waiting.

### The Post That Should Not Be Written

Do not post: "I built a platform to train robot policies, sign up here." Do not post product announcements. Do not post in communities where self-promotion is banned. Do not DM people who haven't shown interest. The Reddit robotics community respects builders who share knowledge. Be that person first.

---

## 6. FOLDER STRUCTURE

```
Z4S/
│
├── frontend/                        # Next.js 14 app
│   ├── app/
│   │   ├── (landing)/               # Landing, pricing, waitlist pages
│   │   │   ├── page.tsx             # Landing page root
│   │   │   ├── pricing/page.tsx
│   │   │   └── waitlist/page.tsx
│   │   ├── (app)/                   # Authenticated app shell
│   │   │   ├── layout.tsx           # Three-panel layout wrapper
│   │   │   ├── workspace/page.tsx   # Main simulation workspace
│   │   │   └── jobs/page.tsx        # Training job history
│   │   ├── api/                     # Next.js API routes (thin proxy only)
│   │   │   ├── auth/route.ts
│   │   │   └── proxy/route.ts       # Forwards to Python backend
│   │   ├── layout.tsx               # Root layout, font imports
│   │   └── globals.css              # CSS variables, base styles
│   │
│   ├── components/
│   │   ├── ui/                      # shadcn auto-generated components
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx          # Icon sidebar, 52px, 6px radius
│   │   │   ├── ChatPanel.tsx        # 280px chat column, 12px radius
│   │   │   └── ViewportPanel.tsx    # Flex-1 3D canvas + tree panel
│   │   ├── viewer/
│   │   │   ├── ThreeCanvas.tsx      # Three.js mount + orbit controls
│   │   │   ├── UrdfParser.ts        # Chunked URDF XML reader
│   │   │   ├── StepParser.ts        # Chunked STEP entity reader
│   │   │   ├── ArmBuilder.ts        # Procedural Three.js arm from joint data
│   │   │   └── JointTree.tsx        # shadcn Tree component for model structure
│   │   ├── chat/
│   │   │   ├── ChatMessages.tsx     # Message list with MD rendering
│   │   │   ├── ChatInput.tsx        # Textarea + send button
│   │   │   └── ScriptApproval.tsx   # Approval gate: diff view + approve/reject
│   │   ├── upload/
│   │   │   └── DropZone.tsx         # Drag-drop zone, format validation
│   │   ├── credits/
│   │   │   ├── CreditChip.tsx       # Topbar credit display
│   │   │   └── BuyCreditsModal.tsx  # Package selector modal
│   │   └── landing/
│   │       ├── Hero.tsx
│   │       ├── Features.tsx
│   │       ├── HowItWorks.tsx
│   │       ├── Testimonials.tsx     # Horizontal auto-scroll strip
│   │       ├── Pricing.tsx
│   │       └── WaitlistForm.tsx
│   │
│   ├── lib/
│   │   ├── api.ts                   # Typed API client (fetch wrappers)
│   │   ├── auth.ts                  # JWT storage, refresh logic
│   │   ├── credits.ts               # Credit calculation helpers
│   │   └── constants.ts             # Env vars, tier definitions
│   │
│   ├── hooks/
│   │   ├── useJobPolling.ts         # Polls /jobs/{id}/status via SSE
│   │   ├── useModelParser.ts        # Orchestrates chunked file parsing
│   │   └── useCredits.ts            # Real-time credit balance
│   │
│   ├── store/
│   │   └── useAppStore.ts           # Zustand global state
│   │
│   ├── types/
│   │   └── index.ts                 # Shared TypeScript interfaces
│   │
│   ├── next.config.js
│   ├── tailwind.config.ts
│   ├── components.json              # shadcn config
│   └── package.json
│
├── backend/                         # Python FastAPI
│   ├── app/
│   │   ├── main.py                  # FastAPI app init, middleware, CORS
│   │   ├── config.py                # Settings, env vars, RunPod env flag
│   │   │
│   │   ├── routers/
│   │   │   ├── auth.py              # POST /auth/register, /auth/login, /auth/refresh
│   │   │   ├── jobs.py              # POST /jobs, GET /jobs/{id}, POST /jobs/{id}/approve
│   │   │   ├── models.py            # POST /models/upload, GET /models/{id}
│   │   │   ├── credits.py           # GET /credits, POST /credits/purchase
│   │   │   └── health.py            # GET /health (no auth, for RunPod probe)
│   │   │
│   │   ├── services/
│   │   │   ├── ai_service.py        # OpenRouter API calls, prompt building
│   │   │   ├── runpod_service.py    # RunPod API: create/status/terminate pod
│   │   │   ├── script_service.py    # Parse AI response, validate Python AST
│   │   │   ├── storage_service.py   # S3 upload/download (MinIO or AWS)
│   │   │   ├── credit_service.py    # Deduct, refund, balance check
│   │   │   └── urdf_service.py      # Server-side URDF validation (backup)
│   │   │
│   │   ├── workers/
│   │   │   ├── job_worker.py        # Redis consumer: picks jobs, calls RunPod
│   │   │   └── monitor_worker.py    # Polls active RunPod pods every 60s
│   │   │
│   │   ├── models/                  # SQLAlchemy ORM models
│   │   │   ├── user.py
│   │   │   ├── job.py
│   │   │   ├── robot_model.py
│   │   │   └── credit_transaction.py
│   │   │
│   │   ├── schemas/                 # Pydantic request/response schemas
│   │   │   ├── auth.py
│   │   │   ├── jobs.py
│   │   │   └── credits.py
│   │   │
│   │   └── db/
│   │       ├── database.py          # SQLAlchemy engine, session factory
│   │       └── migrations/          # Alembic migration files
│   │
│   ├── tests/
│   │   ├── test_urdf_parser.py
│   │   ├── test_script_service.py
│   │   ├── test_runpod_mock.py      # Tests against dry-run mode only
│   │   └── test_credit_service.py
│   │
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
│
├── infra/
│   ├── docker-compose.yml           # Local dev: postgres, redis, minio, backend
│   └── .env.example
│
└── README.md
```

---

## 6. API DESIGN

### Base URL
`https://api.Z4S.io/v1`  
All endpoints require `Authorization: Bearer <jwt>` except `/auth/*` and `/health`.

---

### Authentication

```
POST   /auth/register       Create account, returns JWT + 50 free credits
POST   /auth/login          Email + password → JWT
POST   /auth/refresh        Refresh token → new JWT
GET    /auth/me             Current user profile + credit balance
```

**Register request body**
```
{ "email": string, "password": string, "name": string }
```

**Register response**
```
{ "user": { id, email, name }, "token": string, "credits": 50 }
```

---

### Robot Models

```
POST   /models/upload       Multipart: URDF or STEP file upload → s3_key
GET    /models/{id}         Model metadata + parsed joint JSON
GET    /models              List user's uploaded models
DELETE /models/{id}         Remove model and S3 artifact
```

**Upload response**
```
{
  "model_id": string,
  "name": string,
  "format": "urdf" | "step",
  "file_size_mb": number,
  "s3_key": string,
  "joints": [{ "name": string, "type": string, "lower": number, "upper": number }],
  "links": [{ "name": string }],
  "dof": number
}
```

Large files (>10MB) use a multipart chunked upload protocol: client requests an upload URL, sends chunks with offset headers, backend assembles and stores. This prevents browser memory issues on 100MB+ STEP files.

---

### Training Jobs

```
POST   /jobs                Create job: model_id + task_description → job_id
GET    /jobs/{id}           Job status, progress, logs
GET    /jobs/{id}/script    Get generated Python files for review
POST   /jobs/{id}/approve   User approval → triggers RunPod spawn
POST   /jobs/{id}/cancel    Cancel pending or running job
GET    /jobs/{id}/policy    Download trained policy (.onnx, .pt) when done
GET    /jobs                List all user jobs with pagination
```

**Create job request**
```
{ "model_id": string, "task_description": string, "gpu_tier": "3080" | "4090" }
```

**Create job response (immediate)**
```
{ "job_id": string, "status": "queued", "estimated_credits": number }
```

**Job status response**
```
{
  "job_id": string,
  "status": "queued" | "generating" | "awaiting_approval" | "training" | "done" | "error",
  "progress": number,          // 0–100
  "credits_used": number,
  "estimated_remaining_credits": number,
  "logs": string[],            // last 20 log lines
  "runpod_pod_id": string | null,
  "created_at": string,
  "completed_at": string | null
}
```

**SSE stream** — client opens `GET /jobs/{id}/status/stream` for real-time state pushes. Each event is a JSON-encoded job status object. Connection auto-closes when status is `done` or `error`.

---

### Credits

```
GET    /credits             Current balance + transaction history
POST   /credits/purchase    Create payment intent → returns checkout URL
POST   /credits/webhook     Razorpay/Stripe payment confirmed → add credits
```

**Balance response**
```
{ "balance": number, "transactions": [{ "amount", "type", "description", "created_at" }] }
```

---

### Health

```
GET    /health              { "status": "ok", "db": "ok", "redis": "ok", "runpod_env": "development" | "production" }
```

---

## 7. BACKEND ARCHITECTURE — HOW IT WORKS

### Request Flow: Job Creation to Trained Policy

```
User submits task description in chat
          │
          ▼
POST /jobs  (api-gateway validates JWT + credit balance)
          │
          ▼
job record created in Postgres  (status = queued)
job pushed to Redis list: Z4-LAB:jobs
          │
          ▼
          AI WORKER (Python async task, no GPU needed)
          │   1. Pops job from Redis
          │   2. Fetches parsed joint JSON from Postgres
          │   3. Builds structured prompt for Claude
          │   4. Calls OpenRouter API → receives 3 Python files
          │   5. Runs ast.parse() syntax check on all three
          │   6. Saves files to S3 at scripts/{job_id}/
          │   7. Updates Postgres status = awaiting_approval
          │   8. SSE event fires → frontend renders script for review
          │
          ▼
          APPROVAL GATE (frontend)
          User reads generated task_env.py, rewards.py, config.yaml
          User clicks Approve
          │
          ▼
POST /jobs/{id}/approve
          │   1. Final credit pre-check (balance ≥ job cost + 5)
          │   2. Credits locked (reserved, not deducted yet)
          │   3. Push to second Redis list: Z4-LAB:approved_jobs
          │
          ▼
          RUNPOD WORKER (Python async task)
          │   [DEVELOPMENT MODE: skip RunPod, simulate with delays]
          │   [PRODUCTION MODE:]
          │   1. Call RunPod API: POST /pods → returns pod_id
          │   2. Pod runs Isaac Sim headless + Isaac Lab
          │   3. Pod startup script: pull URDF + scripts from S3
          │   4. Training runs: logs streamed via RunPod log API
          │   5. Worker polls pod status every 60 seconds
          │   6. On completion: policy.pt + policy.onnx uploaded to S3
          │   7. RunPod pod terminated
          │   8. Credits deducted (actual GPU seconds × rate)
          │   9. Status = done, SSE event fires
          │
          ▼
User downloads policy from GET /jobs/{id}/policy
```

### RunPod Integration Detail

The backend uses RunPod's REST API to manage pods. The key calls are:

**Create pod** — POST to RunPod API with container image, GPU type, environment variables (S3 keys, job ID, Isaac Lab script path), and max runtime. The response includes a `pod_id` used for all subsequent operations.

**Query pod status** — GET RunPod pod by ID. Status values: `CREATED`, `RUNNING`, `EXITED`, `TERMINATED`. The monitor worker runs this every 60 seconds per active pod.

**Terminate pod** — DELETE or stop RunPod pod. Called on: job completion, job cancellation, timeout exceeded, user request, anomaly detection.

**Development mode bypass** — When `RUNPOD_ENV=development`, the `runpod_service.py` returns a mock pod object immediately and the monitor worker advances the job state through fake stages with configurable delays. The full state machine runs — only the actual RunPod API call is skipped. This makes the entire product testable without spending a single RunPod credit.

### State Machine

```
QUEUED
  │ (AI worker picks up)
  ▼
GENERATING
  │ (OpenRouter returns script)
  ▼
AWAITING_APPROVAL
  │ (user clicks Approve)
  ▼
TRAINING
  │ (RunPod pod running)
  ▼
DONE ─── or ─── ERROR
```

Any state can transition to ERROR. Only AWAITING_APPROVAL and TRAINING can transition to CANCELLED (via user action). Credits are only deducted on DONE — never on ERROR or CANCELLED.

### Redis Usage

```
Z4-LAB:jobs              LIST  — pending jobs for AI worker (LPUSH / BRPOP)
Z4-LAB:approved_jobs     LIST  — approved jobs for RunPod worker (LPUSH / BRPOP)
job:{id}:status         STRING — current state, read by SSE endpoint
job:{id}:logs           LIST  — last 100 log lines, RPUSH / LRANGE
job:{id}:progress       STRING — integer 0–100
job:{id}:reserved       STRING — credit reservation lock
```

### AI Prompt Architecture

The system prompt instructs Claude to act as an Isaac Lab RL engineer. It defines the response format as a strict JSON object with three keys: `task_env`, `rewards`, `config_yaml`. The user message contains the task description and the joint data JSON extracted from the URDF.

The prompt explicitly instructs Claude to: respect joint limits in the observation space, use the correct action dimensionality (number of non-fixed joints), define episode termination conditions, and return only valid Python that passes AST parsing. The `script_service.py` validates the response before storing it.

If AST validation fails, the AI worker makes one retry with the error message appended to the prompt. If the retry also fails, the job moves to ERROR and the user is shown the raw output for manual inspection.

---

## 8. PRICING PLAN

### Philosophy
Simulation preview is always free. Users pay only for GPU compute — and only after they have reviewed and approved the generated script. This removes the biggest trust barrier: no one fears being charged for something they didn't intend to run.

Credits map 1:1 to GPU minutes. One credit = one minute of RTX 3080 time. RTX 4090 jobs consume 2× credits per minute. This is simple to communicate and simple to verify on the user's credit transaction log.

---

### Tiers

**EXPLORER — Free forever**
- 50 credits on signup (never expires)
- URDF upload: yes
- STEP upload: yes
- AI script generation: yes
- Approval gate: yes
- GPU tier: RTX 3080 only
- Max training time per job: 60 minutes
- Max concurrent jobs: 1
- Policy export: yes (.onnx only)
- Support: community Discord only

*Purpose: get students and learners onto the platform with zero friction. 50 credits = roughly 50 minutes of training, enough to complete a pick-place policy on a simple arm.*

---

**BUILDER — ₹999/month**
- 500 credits per month (rollover up to 2 months)
- GPU tier: RTX 3080 + RTX 4090
- Max training time per job: 4 hours
- Max concurrent jobs: 2
- Policy export: .onnx + .pt
- Priority job queue
- Email support with 48-hour response
- Credit usage dashboard with per-job breakdown

*Purpose: the serious learner or independent researcher who trains 5–10 policies a month.*

---

**ENGINEER — ₹3,499/month**
- 2000 credits per month (rollover up to 3 months)
- GPU tier: RTX 4090 + A6000
- Max training time per job: 8 hours
- Max concurrent jobs: 5
- Policy export: .onnx + .pt + training logs
- Highest priority queue
- Chat support with 24-hour response
- API access (train without the UI)
- Custom domain randomization parameters

*Purpose: startup teams and researchers with weekly training workloads.*

---

**Pay-as-you-go Credit Packs (available to all tiers)**

| Pack | Credits | Price | Per Credit |
|---|---|---|---|
| Starter | 100 | ₹149 | ₹1.49 |
| Standard | 500 | ₹599 | ₹1.20 |
| Pro | 1500 | ₹1,499 | ₹1.00 |
| Studio | 4000 | ₹3,499 | ₹0.87 |

Credit packs never expire. Monthly subscription credits expire at end of billing period (with rollover). Packs are consumed after subscription credits.

---

## 9. LANDING PAGE — STRUCTURE & CTA STRATEGY

The landing page has one job: convert a curious student or hobbyist into a free account signup within 90 seconds of arriving. They arrived from a Reddit post. They know nothing about RL or Isaac Lab. They saw a robot moving on a screen and wondered if they could do that. Every word on the page answers: yes, you can, here's how easy it is.

### UX Writing Rules for This Audience
Never use: "RL policy", "Isaac Lab", "sim2real", "URDF", "DOF" — in hero copy or above the fold. These words are for the features section with tooltips only. The hero speaks the language of the outcome, not the technology. "Your robot learns to move" — not "train an RL locomotion policy."

### Page Structure

**Nav** — Logo left. `Z4S` in mono font, lime color. Links: How It Works · Models · Pricing. Right: Ghost "Sign in" + Primary "Start Free →". Sticky.

**Hero** — H1 two lines max: "Your robot. Trained by AI." Subheadline one sentence: "Upload your robot model, describe what it should do, and watch it learn — no coding required." Two CTAs: `Start Training Free` (primary, lime) and `See it in action` (secondary, ghost, scrolls to demo video embed). Hero visual: Three.js arm animation, auto-rotating, with subtle particle field. Below fold: one-line social proof strip — "Franka · AgileX NERO · Octapedal walker · any URDF."

**Pain → Solution** — Three cards, no tech jargon. Card 1: "Setting up simulation software takes a whole weekend." → "Z4S runs on our servers. Open browser, start training." Card 2: "Writing the code that teaches a robot is a PhD-level skill." → "Describe what you want in plain English. AI writes the code." Card 3: "GPU servers cost more than most laptops." → "Pay only for the minutes you use. First 50 minutes free."

**How It Works** — Four steps, icon + one line each. 1. Upload your robot model 2. Describe the task 3. Review the AI-written plan 4. Watch it train, download the result. Clean horizontal flow on desktop, vertical on mobile.

**Demo Video Block** — Embedded YouTube (unlisted during beta). 90-second screen recording: upload → chat → approve → training → policy download. No voiceover needed — screen labels + ambient music. This is the highest-converting element on the page.

**Supported Models** — Three cards: Franka Emika arm · AgileX NERO arm · Octapedal walking robot. Each has a small Three.js preview (same procedural builder as the app) + "or upload any URDF" below the row.

**Testimonials** — Auto-scrolling strip. Beta Founder testimonials when real ones exist. Placeholder synthetic ones until then. Clear label: "Beta Founders" — honest, not fake.

**Beta Founders Banner** — Full-width lime-tinted section. "Join as a Beta Founder. ₹299/month. 10 spots. First 10 users get a permanent Beta Founder badge and locked-in pricing." CTA: `Claim Your Spot`. Counter: `7 of 10 spots remaining` (manually updated).

**Pricing** — Three tiers as defined in Section 8. Beta tier is fourth card, visually separated with a "LIMITED" label. FAQ accordion: 5 questions. Most important FAQ: "Do I need to know programming?" Answer: No.

**Final CTA** — "Start with 50 free minutes. No card required." Button: `Create Free Account →`.

**Footer** — Logo · tagline · links · "Built for Industry 5.0 · Made in India".

### CTA Copy Rules
- Primary is always `Start Training Free` — outcome-first, no commitment implied
- Never "Sign Up" — implies a form and bureaucracy
- Never "Try for Free" — sounds hesitant
- Beta CTA is `Claim Your Spot` — scarcity + action
- Pricing CTAs: `Start Free` (Explorer) · `Get Builder` · `Get Engineer`

---

## 10. CLAUDE / ANTIGRAVITY PROMPT FOR BUILDING

Use this prompt block when working with Claude Code (antigravity) to build Z4S. Feed it at the start of every major session.

```
You are a senior full-stack engineer building "Z4S" — a SaaS platform that lets students and hobbyists with zero robotics knowledge upload robot models (URDF/STEP) and train RL policies using AI-generated Isaac Lab scripts on RunPod GPUs.

PRODUCT CONTEXT:
- Primary user: student or hobbyist, NO prior robotics knowledge
- Every label, error message, and tooltip assumes the user has never heard of Isaac Lab, RL, or URDF
- Three supported robot types at launch: Franka Emika (arm), AgileX NERO (arm), Octapedal walker (legged)
- Octapedal robots use LOCOMOTION_PROMPT — different system prompt from arm manipulators
- Launch goal: 10 paying beta users in 60 days via Reddit robotics community

TECH STACK:
- Frontend: Next.js 14 app router, TypeScript, Tailwind CSS, shadcn/ui
- Backend: Python FastAPI, SQLAlchemy, Alembic, Redis, S3-compatible storage
- AI: OpenRouter API (model: anthropic/claude-sonnet-4-6)
- GPU: RunPod API (development mode: mock/dry-run, NEVER real GPU unless RUNPOD_ENV=production)
- Auth: JWT, email + password only, no OAuth at V1
- State: Zustand on frontend, Redis on backend

DESIGN SYSTEM:
- Font: JetBrains Mono or Space Mono for ALL UI text — headlines, body, labels, buttons
- Colors: pure black bg (#060608), lime accent (#d5ff5f), dark borders (#1e1e28), body text (#f0f0f8)
- Components: shadcn/ui exclusively — no custom component library, no inline styled-components
- Three-panel app layout: 52px icon sidebar (6px border-radius) / 280px chat panel (12px border-radius) / flex-1 3D viewport
- Language: Plain English everywhere. Never say "URDF", "DOF", "Isaac Lab", "PPO" in user-facing copy without a plain-English explanation in a tooltip
- No animations except: testimonials scroll strip, Three.js viewport, loading skeletons

ROBOT TYPE ROUTING:
- On model upload, detect robot type from URDF joint count and structure
- Arms (Franka, NERO, custom <10 joints): use MANIPULATION_PROMPT template
- Legged robots (octapedal, >10 joints in symmetric pairs): use LOCOMOTION_PROMPT template
- Show robot type detection result to user as a readable confirmation: "I detected this as a walking robot with 8 legs. Does that look right?"

CRITICAL RULES:
1. RUNPOD_ENV=development → NO real RunPod API calls. Mock state machine with 5-second delays per state. Return mock .onnx file. Log "[DRY RUN]" prefix on every skipped RunPod call.
2. Credits deducted ONLY after approval AND ONLY on job DONE status — never on error or cancel.
3. File parsing is always chunked — max 512KB per chunk, yield to browser between chunks via setTimeout.
4. Approval gate is mandatory — POST /jobs/{id}/approve is the only path to TRAINING state.
5. Every FastAPI route has a Pydantic request schema and a Pydantic response schema. No raw dicts.
6. SSE for job streaming — not WebSocket. Endpoint: GET /jobs/{id}/status/stream.
7. All user-facing error messages use plain English. Never expose Python tracebacks or database errors.

WHEN I SAY "build X":
- Identify the correct file path from the folder structure
- Use only shadcn/ui components: Button, Card, Dialog, Input, Badge, Separator, ScrollArea, Tooltip, Progress
- TypeScript strict mode, zero `any` types
- FastAPI: async def, dependency injection for auth (Depends(get_current_user)) and DB (Depends(get_db))
- Errors: always return { "error": string, "code": string, "detail": string | null }
```

---

## 11. DEVELOPMENT PHASES

### Phase 1 — Shell (Week 1)
Landing page with waitlist form. App shell layout (three panels, hardcoded). shadcn component setup. Tailwind + mono font configured. No backend yet.

### Phase 2 — File Parsing (Week 2)
URDF chunked parser in TypeScript. STEP chunked reader. Three.js viewer wired to parsed joint data. Joint tree with shadcn Tree component. No backend yet — all browser-side.

### Phase 3 — Backend Core (Week 3)
FastAPI project structure. Postgres models + Alembic migrations. Auth routes (register, login, JWT). Credit balance endpoint. Redis connection. S3/MinIO connection. All in development mode.

### Phase 4 — Job Pipeline (Week 4)
POST /jobs endpoint. AI worker (OpenRouter integration). Script generation + AST validation. Approval gate endpoint. SSE status streaming. Full state machine in development mode — zero RunPod calls.

### Phase 5 — Frontend Pipeline (Week 5)
Chat panel with job creation flow. Script approval UI (syntax-highlighted diff view). Job status polling via SSE. Credit deduction UI. Download policy button.

### Phase 6 — RunPod Integration (Week 6)
Switch `RUNPOD_ENV` to production for one test job only. Verify container spawn, monitor worker, termination, credit deduction. Extensive logging. Revert to development after verification.

### Phase 7 — Launch Prep (Week 7)
Landing page final polish. Pricing page. Waitlist to signup conversion. 10 internal test accounts. Deploy to Vercel (frontend) + Railway or Render (backend).

---

## 12. ENVIRONMENT VARIABLES

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:8000/v1
NEXT_PUBLIC_APP_NAME=Z4-LAB
NEXT_PUBLIC_STRIPE_KEY=pk_test_...
```

### Backend (.env)
```
DATABASE_URL=postgresql://user:pass@localhost:5432/Z4S
REDIS_URL=redis://localhost:6379
S3_ENDPOINT=http://localhost:9000
S3_BUCKET=Z4S
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
OPENROUTER_API_KEY=sk-or-...
RUNPOD_API_KEY=...
RUNPOD_ENV=development          # NEVER set to production without deliberate action
JWT_SECRET=...
RAZORPAY_KEY_ID=...
RAZORPAY_SECRET=...
ALERT_WEBHOOK_URL=https://discord.com/api/webhooks/...
```

---

*Document version 1.1 — Z4S pre-MVP. Updated with confirmed user answers: primary user = students/hobbyists, supported models = Franka + AgileX NERO + Octapedal, launch goal = 10 paying beta users in 60 days via Reddit, beta pricing = 70% discount. Authored for solo development with antigravity (Claude Code). Update this document at the end of each phase.*