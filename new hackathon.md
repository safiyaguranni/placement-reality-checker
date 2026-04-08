# 🎯 PLACEMENT REALITY CHECK
### *A Comprehensive AI-Powered Student Placement Intelligence Platform*

---

> **Built for students. Driven by data. Powered by AI.**
> An end-to-end placement readiness platform that gives students an honest, data-backed view of their placement chances — and a personalized roadmap to improve.

---

## 📌 Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Architecture Overview](#architecture-overview)
4. [Frontend — Next.js](#frontend--nextjs)
5. [Backend & Database — Supabase](#backend--database--supabase)
6. [AI Resume Engine — Hugging Face](#ai-resume-engine--hugging-face)
7. [Placement Dataset Intelligence — Kaggle](#placement-dataset-intelligence--kaggle)
8. [AI Chatbot — Groq](#ai-chatbot--groq)
9. [Core Features](#core-features)
10. [Advanced Features](#advanced-features)
11. [Database Schema](#database-schema)
12. [File Structure](#file-structure)
13. [Environment Variables](#environment-variables)
14. [Setup & Installation](#setup--installation)
15. [API Reference](#api-reference)
16. [Roadmap](#roadmap)

---

## 🧭 Project Overview

**Placement Reality Check** is a full-stack, AI-augmented web platform built for engineering students preparing for campus placements. It combines:

- Real placement datasets (Kaggle) to benchmark your profile
- NLP-powered resume analysis (Hugging Face)
- A smart AI career mentor chatbot (Groq)
- A persistent, multi-user data backend (Supabase)
- A sleek, dark-mode-first interactive dashboard (Next.js)

Rather than giving vague motivation, this platform delivers a **"Reality Score"** — a multi-factor assessment that honestly tells students where they stand, what they're missing, and what to do next.

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | Next.js 14 (App Router) | Responsive UI, SSR, routing |
| **UI Library** | Tailwind CSS + shadcn/ui | Design system & components |
| **Charts** | Recharts / Chart.js | Analytics & data visualization |
| **Database** | Supabase (PostgreSQL) | Student data, scores, activity |
| **Storage** | Supabase Storage Buckets | PDF resume storage |
| **NLP / AI** | Hugging Face Inference API | Resume parsing, ATS scoring |
| **Dataset** | Kaggle Placement Dataset | Benchmarking, prediction models |
| **Chatbot** | Groq API (LLaMA 3 / Mixtral) | AI career mentor, mock interviews |
| **Deployment** | Vercel | Hosting & CI/CD |

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        NEXT.JS FRONTEND                         │
│  Dashboard │ Resume Upload │ Analytics │ Chat │ Roadmap │ Prep  │
└────────────────────────────┬────────────────────────────────────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
    ┌─────────▼──────┐  ┌────▼─────┐  ┌────▼──────────┐
    │   Supabase     │  │  Groq    │  │  Hugging Face │
    │   PostgreSQL   │  │  API     │  │  Inference    │
    │   + Storage    │  │  Chatbot │  │  NLP Models   │
    └────────────────┘  └──────────┘  └───────────────┘
                                            │
                                   ┌────────▼────────┐
                                   │  Kaggle Dataset │
                                   │  (Preprocessed) │
                                   └─────────────────┘
```

---

## 🖥️ Frontend — Next.js

### Framework Choice: **Next.js 14 with App Router**

Next.js is chosen for its hybrid SSR/SSG capabilities, built-in API routes, and seamless Vercel deployment — perfect for a data-heavy, real-time dashboard.

### Pages & Routes

```
app/
├── page.tsx                     → Landing / Login page
├── dashboard/
│   └── page.tsx                 → Main analytics dashboard
├── resume/
│   ├── upload/page.tsx          → Drag & drop resume upload
│   ├── analysis/page.tsx        → ATS score + AI suggestions
│   └── history/page.tsx         → Resume version history
├── chat/
│   └── page.tsx                 → AI chatbot (Groq)
├── mock-interview/
│   └── page.tsx                 → Mock interview simulator
├── roadmap/
│   └── page.tsx                 → Personalized timeline roadmap
├── companies/
│   ├── page.tsx                 → Company list
│   └── [company]/page.tsx       → Company-specific prep page
├── leaderboard/
│   └── page.tsx                 → Rankings + gamification
├── progress/
│   └── page.tsx                 → Daily/weekly progress tracker
└── compare/
    └── page.tsx                 → Resume vs Job Description matcher
```

### UI Features

#### 🌙 Dark Mode / Clean UI
- Default dark theme with CSS variables
- Toggle between dark and light mode (stored in localStorage)
- High-contrast typography for readability
- Glassmorphism cards with subtle gradients

#### 📱 Multi-Device Responsive Design
- Mobile-first Tailwind CSS grid
- Collapsible sidebar for mobile
- Touch-friendly drag & drop on mobile
- Responsive chart containers with auto-resize

#### 📤 Resume Upload UI (Drag & Drop)
```tsx
// components/ResumeUpload.tsx
- Drag & drop zone with react-dropzone
- Accepts: application/pdf only
- Max size: 5MB
- Upload progress bar
- Preview PDF thumbnail
- Error states (size exceeded, wrong format)
```

#### 📊 Interactive Dashboard
- **Placement Probability Gauge** — circular progress chart
- **Skill Match Radar Chart** — your skills vs. top placed students
- **CGPA vs Placement Correlation** — scatter plot from Kaggle data
- **Branch-wise Trend Lines** — year-over-year hiring trends
- **Company Readiness Cards** — ranked readiness per company
- **Reality Score Panel** — multi-factor score breakdown

#### 🏆 Leaderboard & Gamification
- Points for: resume uploads, mock interview completions, daily streaks
- Weekly rank updates
- Badges: "ATS Pro", "Mock Master", "Streak Warrior"
- Anonymous comparison mode

#### 🔔 Notification System
- Browser push notifications (via Notification API)
- In-app toast alerts
- Daily challenge reminders
- Deadline tracking for application cycles

---

## 🗃️ Backend & Database — Supabase

### Setup: Basic Tables (No Auth)
> Student identity tracked via `student_id` (UUID generated on first visit, stored in localStorage).

### Tables

#### `students`
```sql
CREATE TABLE students (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT,
  email         TEXT,
  college       TEXT,
  branch        TEXT,
  cgpa          FLOAT,
  year_of_study INT,
  skills        TEXT[],         -- Array of skill strings
  projects      JSONB,          -- [{title, description, tech_stack}]
  created_at    TIMESTAMP DEFAULT NOW()
);
```

#### `resumes`
```sql
CREATE TABLE resumes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID REFERENCES students(id),
  file_url      TEXT,           -- Supabase Storage URL
  version       INT DEFAULT 1,
  ats_score     FLOAT,
  summary       TEXT,
  extracted_skills TEXT[],
  uploaded_at   TIMESTAMP DEFAULT NOW()
);
```

#### `ai_analysis`
```sql
CREATE TABLE ai_analysis (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_id     UUID REFERENCES resumes(id),
  student_id    UUID REFERENCES students(id),
  domain        TEXT,           -- Web / AI / Core / Data Science
  weak_areas    TEXT[],
  strong_areas  TEXT[],
  suggestions   JSONB,
  tell_me_about_yourself TEXT,
  created_at    TIMESTAMP DEFAULT NOW()
);
```

#### `placement_scores`
```sql
CREATE TABLE placement_scores (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID REFERENCES students(id),
  reality_score FLOAT,
  placement_probability FLOAT,
  skill_gap_score FLOAT,
  project_score FLOAT,
  cgpa_score    FLOAT,
  recorded_at   TIMESTAMP DEFAULT NOW()
);
```

#### `mock_interviews`
```sql
CREATE TABLE mock_interviews (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID REFERENCES students(id),
  interview_type TEXT,          -- HR / Technical / DSA
  company_target TEXT,
  questions     JSONB,
  responses     JSONB,
  feedback      JSONB,
  confidence_score FLOAT,
  completed_at  TIMESTAMP DEFAULT NOW()
);
```

#### `roadmaps`
```sql
CREATE TABLE roadmaps (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID REFERENCES students(id),
  plan          JSONB,          -- [{day, task, topic, status}]
  generated_at  TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);
```

#### `leaderboard`
```sql
CREATE TABLE leaderboard (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID REFERENCES students(id),
  points        INT DEFAULT 0,
  badges        TEXT[],
  rank          INT,
  streak_days   INT DEFAULT 0,
  updated_at    TIMESTAMP DEFAULT NOW()
);
```

#### `bookmarks`
```sql
CREATE TABLE bookmarks (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID REFERENCES students(id),
  company_name  TEXT,
  role          TEXT,
  job_description TEXT,
  saved_at      TIMESTAMP DEFAULT NOW()
);
```

#### `activity_log`
```sql
CREATE TABLE activity_log (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID REFERENCES students(id),
  action        TEXT,           -- 'resume_upload', 'mock_interview', etc.
  metadata      JSONB,
  created_at    TIMESTAMP DEFAULT NOW()
);
```

#### `feedback`
```sql
CREATE TABLE feedback (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID REFERENCES students(id),
  feature       TEXT,
  rating        INT CHECK (rating BETWEEN 1 AND 5),
  comment       TEXT,
  created_at    TIMESTAMP DEFAULT NOW()
);
```

### Supabase Storage

```
Storage Buckets:
├── resumes/
│   └── {student_id}/
│       ├── resume_v1.pdf
│       ├── resume_v2.pdf
│       └── ...
└── job_descriptions/
    └── {student_id}/
        └── jd_{timestamp}.pdf
```

### Real-time Subscriptions
```typescript
// Real-time leaderboard updates
supabase
  .channel('leaderboard')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'leaderboard' }, 
    (payload) => updateLeaderboardUI(payload))
  .subscribe();
```

---

## 🤗 AI Resume Engine — Hugging Face

### Models Used

| Task | Model |
|---|---|
| Resume Summarization | `facebook/bart-large-cnn` |
| Skill Extraction (NER) | `dslim/bert-base-NER` |
| Grammar Correction | `prithivida/grammar_error_correcter_v1` |
| Text Classification (Domain) | `facebook/bart-large-mnli` (zero-shot) |
| Sentence Similarity (JD Match) | `sentence-transformers/all-MiniLM-L6-v2` |

### API Integration

```typescript
// lib/huggingface.ts
const HF_API_URL = "https://api-inference.huggingface.co/models";

export async function extractSkills(resumeText: string) {
  const response = await fetch(`${HF_API_URL}/dslim/bert-base-NER`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.HF_API_KEY}` },
    body: JSON.stringify({ inputs: resumeText }),
  });
  return response.json();
}

export async function summarizeResume(resumeText: string) {
  const response = await fetch(`${HF_API_URL}/facebook/bart-large-cnn`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.HF_API_KEY}` },
    body: JSON.stringify({ inputs: resumeText, parameters: { max_length: 200 } }),
  });
  return response.json();
}

export async function matchResumeToJD(resumeText: string, jdText: string): Promise<number> {
  // Uses cosine similarity between sentence embeddings
  const response = await fetch(`${HF_API_URL}/sentence-transformers/all-MiniLM-L6-v2`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.HF_API_KEY}` },
    body: JSON.stringify({ inputs: { source_sentence: resumeText, sentences: [jdText] } }),
  });
  const result = await response.json();
  return result[0]; // Similarity score 0–1
}
```

### NLP Feature Breakdown

#### 📋 ATS Score Prediction
- Keyword density analysis vs. job role
- Section completeness check (Education, Skills, Projects, Experience)
- Formatting quality score
- Action verb usage detection
- Quantification check ("improved by 30%" vs "improved")

#### ✍️ Resume Rewriting
- Generates stronger bullet points from weak ones
- Adds impact metrics where missing
- Transforms passive to active voice

#### 🔍 Keyword Optimization
- Compares skills to trending keywords per role (SDE, Data Analyst, etc.)
- Highlights missing high-demand keywords

#### 🃏 Flashcard Generation
- Extracts technologies from resume
- Generates Q&A flashcards per technology
- Categorized by: DSA, Core CS, Domain-specific, Behavioral

#### 🧭 Domain Detection
Detects primary domain from resume content:
- `Web Development`
- `Artificial Intelligence / ML`
- `Core Engineering`
- `Data Science / Analytics`
- `DevOps / Cloud`

---

## 📊 Placement Dataset Intelligence — Kaggle

### Dataset Used
**Campus Recruitment Dataset** — [kaggle.com/datasets/benroshan/factors-affecting-campus-placement](https://www.kaggle.com/datasets/benroshan/factors-affecting-campus-placement)

Features: `gender`, `ssc_p`, `hsc_p`, `degree_p`, `workex`, `etest_p`, `specialisation`, `mba_p`, `status` (Placed/Not Placed), `salary`

### Preprocessing Pipeline
```
raw_data.csv
    → clean_nulls()
    → encode_categorical()
    → normalize_scores()
    → feature_engineer()
    → export → /public/data/placement_processed.json
```

### ML Models (Pre-trained, exported as JSON)

| Model | Purpose |
|---|---|
| Logistic Regression | Placement probability prediction |
| Random Forest | Salary range prediction |
| K-Nearest Neighbors | "Similar profiles" matching |
| Decision Tree | Company type prediction (Service/Product) |

### Dataset-Powered Features

#### 📈 Placement Probability
```
Input:  CGPA, Skills Count, Projects Count, Internship (Y/N), Branch
Output: "You have a 72% placement probability based on 3,000 past profiles"
```

#### 💼 Company Type Prediction
```
Output: "Your profile best matches Service-based companies (TCS, Infosys, Wipro)"
```

#### 📉 CGPA vs Placement Correlation Graph
- Interactive scatter plot
- Student's position highlighted
- Filter by branch / year

#### 🔥 Skill Demand Analysis
- Which skills led to placement in top companies
- Year-over-year trending skills heatmap

#### 🪞 Reality vs Expectation Dashboard
```
Expected: Product company (FAANG-level)
Reality:  Based on your profile, 85% similar students joined service companies
Gap:      Need stronger DSA (LeetCode 200+ problems), system design basics
```

#### 🏅 Benchmarking with Top Performers
- Anonymous profiles of top 10% placed students
- Side-by-side comparison table
- "What they had that you don't" insights

#### 🌍 Region-wise Job Market Analysis
- State/city-level hiring trend map
- Remote vs. on-site ratio
- Relocation readiness checker

---

## 🤖 AI Chatbot — Groq

### Model: `llama3-70b-8192` via Groq API

Groq is chosen for its ultra-fast inference speed, essential for real-time mock interview simulation.

### Chatbot Modes

```
1. Career Mentor Mode       → General career guidance
2. Mock Interview Mode      → Full interview simulation
3. Study Planner Mode       → Personalized study schedule
4. Doubt Solver Mode        → DSA / Aptitude / Subject doubts
5. Resume Reviewer Mode     → Resume-based questioning
6. Daily Challenge Mode     → Daily DSA/aptitude challenge
```

### API Integration

```typescript
// lib/groq.ts
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function chat(messages: Message[], mode: ChatMode) {
  const systemPrompts: Record<ChatMode, string> = {
    career_mentor: `You are an honest, data-driven career mentor for engineering students...`,
    mock_interview: `You are a technical interviewer at a top product company. Ask one question at a time...`,
    study_planner: `You are a study planner. Generate a structured daily/weekly plan...`,
    // ...
  };

  const response = await groq.chat.completions.create({
    model: "llama3-70b-8192",
    messages: [
      { role: "system", content: systemPrompts[mode] },
      ...messages
    ],
    temperature: 0.7,
    max_tokens: 1024,
    stream: true,
  });

  return response;
}
```

### Mock Interview Simulator

#### Interview Flow
```
Round 1: Introduction + Resume-based questions
Round 2: Technical / DSA questions (adaptive difficulty)
Round 3: HR / Behavioral questions
Round 4: Feedback summary
```

#### Real-time Feedback Metrics
- **Clarity Score** — coherence of answers
- **Confidence Indicator** — based on response completeness
- **Technical Accuracy** — compared against expected answers
- **Follow-up Handling** — how well the student responds to probing

#### Feedback Output Example
```json
{
  "overall_score": 67,
  "strengths": ["Good project explanation", "Decent system design basics"],
  "weaknesses": ["DSA explanations unclear", "No STAR format in behavioral answers"],
  "next_steps": ["Practice 20 medium LeetCode problems this week", "Learn STAR method"],
  "company_readiness": {
    "TCS": 88,
    "Wipro": 85,
    "Infosys": 82,
    "Amazon": 41,
    "Google": 23
  }
}
```

### Groq Chatbot Features

| Feature | Description |
|---|---|
| **Personalized Guidance** | Based on student's resume + scores |
| **Honest Feedback** | "You need stronger DSA for product companies" |
| **Follow-up Questions** | Adaptive questioning based on previous answers |
| **Doubt Solving** | DSA, aptitude, core subjects (OS, DBMS, CN) |
| **Company Tips** | "For Amazon: focus on arrays, trees, LP principles" |
| **Daily Challenge** | One DSA problem + one aptitude question daily |
| **Behavioral Prep** | STAR-format answer generator |
| **What to do next** | Prioritized 3-step action plan |

---

## ⚙️ Core Features

### 📊 1. Placement Probability Prediction
- Multi-factor model using Kaggle dataset + student profile
- Factors: CGPA, Skills, Projects, Internship, Branch, ATS Score
- Output: Percentage score with breakdown per factor

### 📄 2. Resume Upload + ATS Scoring + AI Enhancement
- Drag & drop PDF upload → stored in Supabase
- Parsed via pdf-parse + Hugging Face NLP
- ATS score generated with improvement checklist
- One-click AI rewrite suggestions

### 📈 3. Smart Skill Gap Identification
- Compares extracted skills vs. top placed profiles
- Priority-ranked missing skills list
- Category breakdown: DSA, Web, AI/ML, Soft Skills

### 🤖 4. AI Career Mentor Chatbot
- 24/7 Groq-powered chatbot
- Context-aware (reads student's resume + scores)
- Streaming responses for real-time feel

### 📚 5. Flashcards & Question Generator
- Auto-generated from resume technologies
- Spaced repetition tracker
- Categories: DSA, Core CS, Domain, HR/Behavioral

### 📉 6. Reality Score
A composite score (0–100) calculated from:
```
Reality Score = 
  (CGPA Score × 0.20) +
  (ATS Score × 0.25) +
  (Skill Match Score × 0.25) +
  (Project Quality Score × 0.15) +
  (Mock Interview Score × 0.15)
```

---

## 🚀 Advanced Features

### 🎯 Company-Specific Readiness Checker
```
You are 65% ready for Amazon
Missing: System Design basics, 150+ LeetCode mediums, Leadership Principles
Timeline to ready: ~6 weeks with focused preparation
```

### 🪞 Reality vs Expectation Dashboard
Interactive split-screen:
- Left: Student's expected outcome
- Right: AI-predicted realistic outcome
- Gap analysis with actionable steps

### 🧪 Mock Interview Simulator
- Multi-round (HR + Technical + DSA)
- Streaming real-time responses
- Post-interview detailed feedback report
- Save & replay session

### 📅 Personalized Roadmap Generator
Timeline-format view with:
- Day-by-day tasks
- Weekly milestones
- Topic checkboxes
- Streak tracker

### 📉 Resume vs Job Description Match Analyzer
- Side-by-side comparison
- Color-coded keyword highlights
- Match score (0–100%)
- Missing keywords list

### 🏆 Leaderboard & Gamification
- Points system for all platform activities
- Weekly reset with persistent badges
- Motivational rank-up notifications
- Department-wise filters

### 📊 Placement Trend Visualizer
- Year-wise hiring trends by company
- Branch-wise graphs
- Salary range evolution over years
- Top companies by offer count

### 🧠 AI Resume Auto-Improver
1. Upload resume
2. Select target role
3. Get rewritten version with:
   - Stronger bullet points
   - Keyword optimization
   - ATS-friendly formatting suggestions

### 🔍 ATS Rejection Risk Analyzer
- Simulates ATS software screening
- Detects: missing keywords, poor formatting, wrong file structure
- Risk level: Low / Medium / High
- Auto-fix suggestions

### 📈 Progress Tracking
- Daily activity graph (GitHub-style heatmap)
- Score improvement trend line
- Milestone celebrations (confetti on achievements)

---

## 📁 File Structure

```
placement-reality-check/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── dashboard/
│   ├── resume/
│   ├── chat/
│   ├── mock-interview/
│   ├── roadmap/
│   ├── companies/
│   ├── leaderboard/
│   ├── progress/
│   └── compare/
├── components/
│   ├── ui/                      # shadcn/ui components
│   ├── charts/                  # Recharts wrappers
│   ├── ResumeUpload.tsx
│   ├── ChatInterface.tsx
│   ├── RealityScoreCard.tsx
│   ├── CompanyReadinessCard.tsx
│   ├── RoadmapTimeline.tsx
│   ├── LeaderboardTable.tsx
│   ├── FlashcardDeck.tsx
│   ├── MockInterviewPanel.tsx
│   └── NotificationBell.tsx
├── lib/
│   ├── supabase.ts              # Supabase client
│   ├── huggingface.ts           # HF API calls
│   ├── groq.ts                  # Groq chat functions
│   ├── kaggle-models.ts         # Pre-trained model inference
│   ├── pdf-parser.ts            # Resume text extraction
│   ├── ats-scorer.ts            # ATS scoring logic
│   └── reality-score.ts         # Reality Score calculator
├── hooks/
│   ├── useStudent.ts
│   ├── useResumeAnalysis.ts
│   ├── useMockInterview.ts
│   └── useLeaderboard.ts
├── public/
│   └── data/
│       └── placement_processed.json   # Preprocessed Kaggle data
├── styles/
│   └── globals.css
├── types/
│   └── index.ts
├── .env.local
├── next.config.js
├── tailwind.config.ts
└── package.json
```

---

## 🔐 Environment Variables

```env
# .env.local

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Hugging Face
HF_API_KEY=hf_your_api_key_here

# Groq
GROQ_API_KEY=gsk_your_groq_api_key_here

# App Config
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## ⚡ Setup & Installation

### Prerequisites
- Node.js 18+
- npm or pnpm
- Supabase account (free tier works)
- Hugging Face account (free inference API)
- Groq account (free API key)

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/your-username/placement-reality-check.git
cd placement-reality-check

# 2. Install dependencies
npm install
# or
pnpm install

# 3. Set up environment variables
cp .env.example .env.local
# Fill in your API keys

# 4. Set up Supabase
# - Create project at supabase.com
# - Run SQL from /supabase/schema.sql in the SQL editor
# - Create storage buckets: 'resumes' and 'job_descriptions'

# 5. Run development server
npm run dev

# 6. Open http://localhost:3000
```

### Key Dependencies

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "@supabase/supabase-js": "^2.39.0",
    "groq-sdk": "^0.3.0",
    "recharts": "^2.10.0",
    "react-dropzone": "^14.2.0",
    "pdf-parse": "^1.1.1",
    "framer-motion": "^10.16.0",
    "tailwindcss": "^3.4.0",
    "@shadcn/ui": "latest",
    "lucide-react": "^0.309.0",
    "date-fns": "^3.0.0",
    "zustand": "^4.4.0"
  }
}
```

---

## 📡 API Reference

### Internal Next.js API Routes

| Endpoint | Method | Description |
|---|---|---|
| `/api/resume/upload` | POST | Upload resume PDF to Supabase |
| `/api/resume/analyze` | POST | Trigger HF NLP analysis |
| `/api/resume/score` | GET | Fetch ATS score for resume |
| `/api/chat` | POST | Stream Groq chat response |
| `/api/mock-interview/start` | POST | Initialize mock interview session |
| `/api/mock-interview/feedback` | POST | Generate post-interview feedback |
| `/api/placement/predict` | POST | Predict placement probability |
| `/api/roadmap/generate` | POST | Generate personalized roadmap |
| `/api/jd/match` | POST | Compare resume vs job description |
| `/api/leaderboard` | GET | Fetch leaderboard data |
| `/api/student/profile` | GET/PUT | Get or update student profile |

---

## 🗺️ Roadmap

### Phase 1 — MVP (Weeks 1–3)
- [x] Project setup (Next.js + Supabase + Tailwind)
- [ ] Student profile form
- [ ] Resume upload (Supabase Storage)
- [ ] Basic HF resume analysis
- [ ] Placement probability (Kaggle model)
- [ ] Groq chatbot (Career Mentor mode)
- [ ] Basic dashboard with charts

### Phase 2 — Core Features (Weeks 4–6)
- [ ] ATS scoring engine
- [ ] Reality Score calculator
- [ ] Mock interview simulator
- [ ] Company readiness cards
- [ ] Skill gap identification
- [ ] Personalized roadmap (timeline)

### Phase 3 — Advanced Features (Weeks 7–9)
- [ ] Leaderboard + gamification
- [ ] Resume vs JD comparison
- [ ] Flashcard generator
- [ ] Progress tracking heatmap
- [ ] Notification system
- [ ] Reality vs Expectation dashboard

### Phase 4 — Polish & Scale (Weeks 10–12)
- [ ] Dark/light mode toggle
- [ ] Mobile optimization
- [ ] Performance tuning (lazy loading, caching)
- [ ] User feedback system
- [ ] Voice-based mock interview (future)
- [ ] RAG-based chatbot (context-aware, future)
- [ ] Real-time dataset updates (future)

---

## 📝 Notes & Best Practices

- **PDF Parsing**: Use `pdf-parse` on the server-side (API route) only — it's not browser-compatible.
- **Hugging Face Rate Limits**: Free tier has rate limits. Cache analysis results in Supabase to avoid repeated API calls.
- **Groq Streaming**: Use `stream: true` for real-time chat feel. Handle `AsyncIterable` response in the frontend.
- **Supabase RLS**: Even without auth, enable Row Level Security with policies using `student_id` stored in localStorage.
- **Kaggle Model**: Pre-process and export the trained model as a JSON decision tree or run a lightweight Python Flask API as a companion service.
- **Mobile Drag & Drop**: Test react-dropzone thoroughly on iOS Safari — fallback to file picker button for mobile.

---

*Built with ❤️ for engineering students who deserve honest feedback, not just motivation.*

---

**License**: MIT  
**Version**: 1.0.0  
**Last Updated**: April 2026
