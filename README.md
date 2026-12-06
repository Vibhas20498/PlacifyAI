# Placify — AI Career Atelier & Placement Intelligence Platform

> **Explainable Placement Analytics · Live Multi-Language War Room · Real-Time Job Intelligence**  
> An end-to-end technical career readiness and placement preparation platform built with Next.js 14, React 18, TypeScript, Tailwind CSS, Framer Motion, Supabase, and Google Gemini AI.

---

## Core Modules & Capabilities

### 1. Placement War Room (`/placement-war-room`)
Configurable placement simulation across major hiring tracks (`TCS Digital`, `Infosys SP`, `Google SDE`, `Deloitte USI`, `Zepto Startup`) supporting **3 simulation modes**: **Complete All 4 Rounds**, **Test Only Mode (R1/R2)**, or **Mock Interview Only (R3/R4)**:
- **Round 1 — MCQ Screening:** Timed aptitude, DSA, and CS core assessments.
- **Round 2 — Multi-Language Coding IDE & Sandbox (`/api/war-room/execute`):**
  - **JavaScript (ES6):** Live in-browser execution against test suites.
  - **Python 3 & Java (JDK 21):** Executed locally inside isolated temporary directories with strict timeouts and automatic cleanup, with cloud fallback via Paiza.io.
  - **C++ (GCC 14.2 C++20):** Remote compilation & execution via Compiler Explorer (`godbolt.org`), with Paiza.io fallback.
- **Rounds 3 & 4 — Live Proctored Technical & HR Counter-Questioning (`/api/war-room/counter`):** Enforces compulsory camera + microphone activation, runs real-time computer-vision gaze/framing analysis and focus/paste monitoring (`proctor-detector.ts`) with Trust Integrity scoring, and delivers Gemini-powered follow-up questions.
- **Drive History & Saved Offer Archive:** Persists completed drive attempts, elimination diagnostics, and earned offer letters across sessions.

### 2. Real-Time Job Analyzer & Application Tracker (`/job-analyzer`, `/jobs`)
- **Live Off-Campus Feed (`/api/jobs/live`):** Fetches current open roles from **Himalayas**, **Remotive**, and **Arbeitnow**, filters out non-technical roles, extracts required stack skills, and computes live skill-match percentages against the candidate's verified skills.
- **Platform Search Portals:** Deep-linked searches pre-filled for LinkedIn, Naukri, Indeed India, Wellfound, and Internshala.
- **Off-Campus Application Tracker:** Full status pipeline (`Saved` → `Applied` → `Interviewing` → `Offer` → `Rejected`) with editable notes, quick-add external job links, and **Track** toggles on job cards.
- **Live Topbar Notifications (`Topbar.tsx`):** Surfaces live matching job openings directly inside the header dropdown.

### 3. Resume ATS Intelligence & Bullet Rewriter (`/resume`)
- **PDF, DOCX & Text Parsing:** Extracts structured entities (`pdf2json`, `unpdf`), scores resumes across 4 ATS pillars (Keyword Match, Measurable Results, Action Verbs, Structure & Contact), and identifies weak phrasing.
- **RAG + Gemini AI Rewriter (`/api/resume/ai-rewrite`, `/api/resume/rag-search`):** Grounds feedback against target-role rubrics and company profiles, rewrites resume bullets with quantified impact metrics, offers multi-tone rewriting, inline editing, version comparison, and ATS export modals.

### 4. Skill Gap Benchmarks & Synced Learning Roadmap (`/skill-gap`, `/learning-roadmap`)
- **10 Dedicated Skill Gap Profiles:** Covers `Fullstack SDE`, `Backend SDE`, `Frontend SDE`, `Mobile Dev`, `Data & AI`, `Data Analyst`, `Cloud & DevOps`, `Cybersecurity`, `QA / SDET`, and `Product / APM` with self-rated proficiency sliders, missing skill hours, and priority tags (`must-have`, `recommended`, `bonus`).
- **Dynamic Learning Roadmap (`/learning-roadmap`):** Syncs live with verified skills and gap ratings from `UserContext`, highlighting which roadmap modules bridge active skill gaps and persisting completion status across devices.

### 5. AI Career Coach, Mock Interview & Placement Predictor
- **RAG Career Coach (`/ai-coach`, `/api/coach/chat`):** Conversational advisor powered by Gemini + local RAG rubric retrieval tailored to the user's real CGPA, ATS score, verified skills, and target role.
- **Mock Interview Simulator (`/mock-interview`):** Role- and company-calibrated technical, behavioral, coding, and resume-based interview rooms with voice dictation support, session history, and weakness roadmaps (`/api/interview/*`).
- **ML Placement Predictor (`/placement-prediction`) & What-If Simulator (`/what-if`):** Explainable readiness scoring, driver attribution, and interactive sliders to test counterfactual gains (CGPA, projects, DSA rating, cloud deployment, verified skills).

### 6. Authentication, Onboarding & 12 Target Role Profiles
- **Email OTP Authentication (`/login`, `/register`, `/api/auth/send-otp`, `/api/auth/verify-otp`):** Passwordless 6-digit single-use verification via Nodemailer SMTP (with automatic local dev code preview fallback when SMTP is unconfigured).
- **12 Unified Target Role Profiles (`lib/roles/target-roles.ts`):** Consistent selection across registration, onboarding, profile settings, ATS analysis, Skill Gap evaluation, Mock Interviews, and Job Analyzer:
  - *Software Engineering:* `Fullstack Software Engineer`, `Backend Software Engineer`, `Frontend Software Engineer`, `Mobile App Developer (Android / Flutter)`
  - *Data & AI:* `Data Engineer / ML Engineer`, `AI/ML Engineer`, `Data Scientist`
  - *Product & Analytics:* `Data Analyst`, `Product Analyst / Associate PM`
  - *Cloud, Security & Quality:* `DevOps / Cloud Platform Engineer`, `Cybersecurity Analyst / Engineer`, `QA Automation / SDET Engineer`
- **Website Opening Animation (`WebsiteOpening.tsx`):** Obsidian Noir sequential slow typewriter intro with a 5-column staggered shutter reveal on initial visit (`Skip Intro →` and `Esc` key supported).
- **Cross-Device Progress Persistence (`/api/user-progress`):** Syncs roadmap status, skill gap levels, tracked job applications, and War Room history to Supabase Postgres (`user_progress` table) with automatic `localStorage` fallback.

---

## Tech Stack

- **Framework:** Next.js `14.2.21` (App Router), React `18.3.1`, TypeScript `5.7.2`
- **Styling & Motion:** Tailwind CSS `3.4.16`, Framer Motion `11.15.0`, Lucide React
- **Typography:** `Bricolage Grotesque`, `Plus Jakarta Sans`, `JetBrains Mono`
- **Backend, Auth & Persistence:** Next.js Route Handlers, Supabase (`@supabase/supabase-js`, `@supabase/ssr`), Nodemailer (`nodemailer`)
- **AI & Parsing:** Google Gemini REST API (`gemini-flash-lite-latest`, `gemini-3-flash-preview`, `gemini-flash-latest`), `pdf2json`, `unpdf`

---

## Getting Started

### Prerequisites
- **Node.js** 18.x or higher (tested on Node 20/24)
- **npm** 9.x or higher
- *(Optional for local War Room Round 2 compilation)* **Python 3** and **Java JDK (`javac` / `java`)** in system `PATH` (cloud fallbacks handle C++ via Compiler Explorer / Paiza.io)

### 1. Install & Run Locally

```bash
git clone https://github.com/Vibhas20498/PlacifyAI.git
cd PlacifyAI
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 2. Environment Variables (`.env.local`)

Create a `.env.local` file in the repository root:

```env
# Google Gemini AI (AI Coach, War Room Counter-Questions, Bullet Rewriter)
GEMINI_API_KEY=your_gemini_api_key

# Supabase Database (Profiles, Interviews, OTPs, User Progress)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# SMTP Email Dispatch for OTP Login/Registration (Optional in local dev)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_smtp_email
SMTP_PASS=your_smtp_app_password
SMTP_FROM="Placify Security <your_smtp_email>"
```

> **Note:** If SMTP or Supabase credentials are omitted locally, Placify automatically falls back to local dev OTP previews and `localStorage` persistence.

### 3. Supabase Database Setup (Optional Cloud Sync)

Run the SQL scripts in your Supabase SQL Editor in order:
1. [`supabase/schema.sql`](./supabase/schema.sql) — Core profiles and OTP tables
2. [`supabase/migrations/20261014_interview_schema.sql`](./supabase/migrations/20261014_interview_schema.sql) — Mock interview sessions and question evaluations
3. [`supabase/migrations/20261205_user_progress_schema.sql`](./supabase/migrations/20261205_user_progress_schema.sql) — Cross-device `user_progress` table (`roadmap_statuses`, `skill_gap_levels`, `tracked_applications`, `war_room_history`)

---

## Scripts

```bash
npm run dev       # Start Next.js development server
npm run build     # Build production bundle
npm run start     # Start production server
npm run lint      # Run ESLint check
npx tsc --noEmit  # Run TypeScript type check
```

---

## Hosting on Vercel & Render

The repository includes deployment configs ([`vercel.json`](./vercel.json), [`render.yaml`](./render.yaml), [`.env.example`](./.env.example)) and Supabase-backed serverless OTP verification:

### Option A: Deploy on Vercel
1. Go to [vercel.com/new](https://vercel.com/new) and import `Vibhas20498/PlacifyAI`.
2. Framework Preset is auto-detected as **Next.js** (`vercel.json`).
3. Add all variables from `.env.example` (`GEMINI_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SMTP_*`) in **Settings → Environment Variables**.
4. Click **Deploy**.

### Option B: Deploy on Render
1. Go to [dashboard.render.com](https://dashboard.render.com) → **New +** → **Blueprint** (or **Web Service**), connect `Vibhas20498/PlacifyAI`, and select `render.yaml`.
   - Build Command: `npm install && npm run build`
   - Start Command: `npm run start`
2. Fill in the prompt values for `GEMINI_API_KEY`, Supabase keys, and `SMTP_*` credentials.
3. Click **Apply / Create Web Service**.

---

## Project Structure

```text
PlacifyAI/
├── app/
│   ├── page.tsx                        # Landing page & interactive workbench preview
│   ├── layout.tsx                      # Fonts, UserProvider & WebsiteOpening curtain
│   ├── login/ & register/ & onboarding/# Email OTP authentication & onboarding flow
│   ├── dashboard/page.tsx              # Placement readiness command center
│   ├── profile/page.tsx                # Candidate profile & target role settings
│   ├── resume/page.tsx                 # ATS analyzer, RAG audit & AI bullet rewriter
│   ├── placement-war-room/page.tsx     # 4-round drive simulator & offer archive
│   ├── job-analyzer/page.tsx           # Real-time job feed & application tracker
│   ├── jobs/page.tsx                   # Role-matched open job directory & portals
│   ├── skill-gap/page.tsx              # Interactive skill-gap analyzer (10 tracks)
│   ├── learning-roadmap/page.tsx       # Skill-gap-synced learning roadmap
│   ├── placement-prediction/page.tsx   # Explainable probability & driver breakdown
│   ├── what-if/page.tsx                # Interactive trajectory sensitivity simulator
│   ├── mock-interview/page.tsx         # Conversational AI mock interview suite
│   ├── ai-coach/page.tsx               # RAG + Gemini career advisor terminal
│   └── api/
│       ├── auth/                       # send-otp, verify-otp
│       ├── coach/chat/                 # RAG + Gemini career coach endpoint
│       ├── interview/                  # start, answer, finish, history
│       ├── jobs/live/ & linkedin/jobs/ # Real-time aggregated job APIs
│       ├── profile/                    # Profile persistence API
│       ├── resume/                     # Resume parse, ai-rewrite, rag-search
│       ├── user-progress/              # Supabase/fallback cross-device progress sync
│       └── war-room/                   # execute (Python/Java/C++), counter (Gemini)
├── components/
│   ├── auth/                           # OTP input components
│   ├── brand/                          # PlacifyLogo, WebsiteOpening intro curtain
│   ├── interview/                      # Setup wizard, room, report, roadmap, history
│   ├── layout/                         # AppShell, Sidebar, Topbar
│   ├── motif/                          # Career node-path SVGs
│   ├── resume/                         # Upload dropzone, heatmap, comparator, RAG cards
│   ├── ui/                             # Animated counters, tabs, radar & bar charts
│   └── war-room/                       # Rounds 1–4, compiler view, avatar, offer letter
├── lib/
│   ├── ai/bullet-rewriter.ts           # Multi-provider AI resume bullet synthesis
│   ├── email/otp-service.ts            # OTP hashing, verification & Nodemailer transport
│   ├── interview/                      # Mock interview engine & rubrics
│   ├── jobs/real-jobs.ts               # Live job aggregator & role skill scoring
│   ├── ml-engine/index.ts              # Explainable placement probability calculations
│   ├── placement-war-room/             # Drive pools, compiler helpers & interviewer logic
│   ├── rag-engine/                     # Hybrid vector search & hiring knowledge base
│   ├── resume/                         # ATS parser, company profiles, analyzer
│   ├── roles/target-roles.ts           # Unified 12 target role registry
│   ├── skill-gap/benchmarks.ts         # 10 role benchmark matrices & gap computation
│   └── store/                          # UserContext & cross-device progress sync
└── supabase/
    ├── schema.sql
    ├── reset.sql
    └── migrations/
        ├── 20261014_interview_schema.sql
        └── 20261205_user_progress_schema.sql
```
