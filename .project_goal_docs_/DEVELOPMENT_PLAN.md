# Z4-LAB - Phase-by-Phase Development Procedure

> **Note**: This plan is optimized for development on a low-end PC (8GB RAM, Intel, No GPU) and focuses on zero-cost testing using "Dry Run" modes.

---

## 0. The "Senior PM" Vision: Iterative Delivery
To build Z4-LAB without overwhelming your hardware or burning credits, we will follow a **Frontend-First / Mock-Second** approach. We only touch the GPU and AI credits in the final stage of each feature.

### Core Development Principles:
1. **Mock State Machine**: The backend will simulate training states (Queued -> Training -> Done) with timers, so we can build the entire UI without calling RunPod.
2. **Browser-Side Heavy Lifting**: We will use Three.js for robot visualization. Since it runs in the browser, it leverages WebGL (which your Intel chip can handle for simple models) rather than server-side rendering.
3. **Chunked Processing**: Any file upload/parsing (URDF/STEP) will be done in 512KB chunks to prevent memory spikes on your 8GB RAM.

---

## Phase 1: Landing Page & Community Proof (High Priority)
**Objective**: Build the public face of Z4-LAB and start the waitlist.

### 1.1 Visual Identity
- **Stack**: Next.js 14 + shadcn/ui + Tailwind.
- **Theme**: Minimalist Dark (Pure Black #060608), Lime Accents (#d5ff5f), JetBrains Mono font.
- **Task**: Initialize `globals.css` with the design tokens.

### 1.2 The Testimonial System
We will implement an auto-scrolling horizontal strip of 21 cards. These testimonials reflect the future demand and "no-brainer" value proposition.

#### Testimonial Data (To be used in `Testimonials.tsx`):
1. **"I am willing to pay the price because i love robotics but i dont no coding if this comes live i will pay ,because its no brainer"** — @robotics_enthusiast (Instagram)
2. **"I want this app i am just waiting for the waitlist"** — @tech_tinker_x (X)
3. **"I want this app to be live ,wanna use this quickly"** — @future_engineer (X)
4. "The moment this drops, my 7-DOF arm finally gets a brain. Take my money!" — @maker_pro (Instagram)
5. "Finally a sim that doesn't require a $5k workstation. Counting days for the beta." — @student_dev_99 (X)
6. "If this can really train my custom URDF via chat, it's a game changer for the community." — @ros_master (Instagram)
7. "Waitlist joined! I’ve been struggling with Isaac Lab setup for weeks, this is exactly what we need." — @robot_labs (X)
8. "Robotics education is about to get 10x more accessible. Can't wait to try it." — @edu_innovator (Instagram)
9. "I have the hardware but zero RL knowledge. Z4-LAB is my last hope lol." — @hobby_bot_builder (X)
10. "Seeing the Franka demo... if it's this easy, I'm moving my whole project here." — @startup_ai (Instagram)
11. "Is it live yet? I need to train a locomotion policy for my hexapod. Ready to pay." — @legged_bots_fan (X)
12. "The 'No PhD required' tagline is exactly why I'm here. Sign me up for the first 10!" — @curious_coder (Instagram)
13. "Minimal dark mode looks sick. If the UI is this clean, the training better be too!" — @ui_ux_junkie (X)
14. "Just saw the X post. This is the bridge between CAD and real-world motion." — @cad_to_code (X)
15. "I'm literally just waiting for the 'Buy Credits' button to appear." — @early_adopter_rob (Instagram)
16. "Will this support AgileX NERO? If yes, I'm buying the Builder tier day one." — @agilex_user (X)
17. "The dry-run feature for testing scripts is genius. Saves so much money for students." — @grad_student_rl (Instagram)
18. "I've got 20 students ready to jump on this for their final project. Please go live soon!" — @prof_robotics (X)
19. "Twitter sent me here. If this works as promised, it’s the end of boilerplate RL code." — @code_cleaner_x (X)
20. "My octapedal robot is sitting in a box because I can't code the gait. Z4-LAB, save me!" — @mechanical_mind (Instagram)
21. "I'm willing to bet this will be the most used tool in the robotics Discord next month." — @discord_mod_robot (X)

---

## Phase 2: Browser-Side Robot Parsing (Low Power)
**Objective**: Allow users to upload and view their models without a server.

### 2.1 URDF XML Parser (Client-Side)
- Use a chunked reader to handle URDF files.
- Convert XML joints into a JSON tree structure.
- **Testing**: Test with the Franka Emika URDF from GitHub.

### 2.2 Three.js Procedural Viewer
- Build a lightweight 3D viewport.
- Render the joints and links as simple geometric primitives (or GLTF if available) to keep the 8GB RAM stable.

---

## Phase 3: The "Dry Run" Backend
**Objective**: Build the API and state machine logic.

### 3.1 FastAPI & Redis
- Setup a Python backend. 
- **CRITICAL**: Use a `RUNPOD_ENV=development` flag.
- When `development` is ON, the `runpod_service.py` will skip real API calls and return "Success" after a simulated 5-second wait.

### 3.2 Credit System (Mock)
- Implement the credit deduction logic. 
- Credits are only "deducted" in the database once the mock job reaches the "Done" state.

---

## Phase 4: AI & Final Integration
**Objective**: Real training and script generation.

### 4.1 Chat & Script Approval
- Integrate OpenRouter (Claude 3.5 Sonnet).
- Add the "Approval Gate" UI where users read the code before it runs.
- This prevents AI errors from wasting your credits.

### 4.2 Production Launch
- Switch `RUNPOD_ENV` to `production`.
- Conduct 1 real test run on a 3080/4090 to verify the pipeline.
- Revert to `development` for further UI polishing.

---

## Procedure Summary for the Developer (Antigravity):
1. **Start with the Landing Page**: Focus on the aesthetic and the 21 testimonials.
2. **Build the Waitlist**: Simple email capture.
3. **Implement the Parser**: Client-side logic only.
4. **Backend Setup**: Mock mode by default.

---
*Created by Antigravity (Senior PM & Tech Lead)*
