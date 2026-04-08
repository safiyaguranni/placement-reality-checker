-- ============================================
-- Placement Reality Check — Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================

-- Students table
CREATE TABLE students (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT,
  email         TEXT,
  college       TEXT,
  branch        TEXT,
  cgpa          FLOAT,
  year_of_study INT,
  skills        TEXT[],
  projects      JSONB,
  created_at    TIMESTAMP DEFAULT NOW()
);

-- Resumes table
CREATE TABLE resumes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID REFERENCES students(id),
  file_url      TEXT,
  version       INT DEFAULT 1,
  ats_score     FLOAT,
  summary       TEXT,
  extracted_skills TEXT[],
  uploaded_at   TIMESTAMP DEFAULT NOW()
);

-- AI Analysis table
CREATE TABLE ai_analysis (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_id     UUID REFERENCES resumes(id),
  student_id    UUID REFERENCES students(id),
  domain        TEXT,
  weak_areas    TEXT[],
  strong_areas  TEXT[],
  suggestions   JSONB,
  tell_me_about_yourself TEXT,
  created_at    TIMESTAMP DEFAULT NOW()
);

-- Placement Scores table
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

-- Mock Interviews table
CREATE TABLE mock_interviews (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID REFERENCES students(id),
  interview_type TEXT,
  company_target TEXT,
  questions     JSONB,
  responses     JSONB,
  feedback      JSONB,
  confidence_score FLOAT,
  completed_at  TIMESTAMP DEFAULT NOW()
);

-- Roadmaps table
CREATE TABLE roadmaps (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID REFERENCES students(id),
  plan          JSONB,
  generated_at  TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);

-- Leaderboard table
CREATE TABLE leaderboard (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID REFERENCES students(id),
  points        INT DEFAULT 0,
  badges        TEXT[],
  rank          INT,
  streak_days   INT DEFAULT 0,
  updated_at    TIMESTAMP DEFAULT NOW()
);

-- Bookmarks table
CREATE TABLE bookmarks (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID REFERENCES students(id),
  company_name  TEXT,
  role          TEXT,
  job_description TEXT,
  saved_at      TIMESTAMP DEFAULT NOW()
);

-- Activity Log table
CREATE TABLE activity_log (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID REFERENCES students(id),
  action        TEXT,
  metadata      JSONB,
  created_at    TIMESTAMP DEFAULT NOW()
);

-- Feedback table
CREATE TABLE feedback (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID REFERENCES students(id),
  feature       TEXT,
  rating        INT CHECK (rating BETWEEN 1 AND 5),
  comment       TEXT,
  created_at    TIMESTAMP DEFAULT NOW()
);

-- Notes table (for student file uploads)
CREATE TABLE notes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID REFERENCES students(id),
  file_name     TEXT,
  file_url      TEXT,
  file_size     BIGINT,
  file_type     TEXT,
  uploaded_at   TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- Storage Buckets (Create these manually in Supabase Dashboard)
-- ============================================
-- 1. Bucket Name: "resumes"   (Public: false)
-- 2. Bucket Name: "notes"     (Public: true)
-- 3. Bucket Name: "job_descriptions" (Public: false)

-- ============================================
-- RLS Policies (optional, basic access)
-- ============================================
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE placement_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboard ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- Allow all operations for now (no auth — using student_id from localStorage)
CREATE POLICY "Allow all" ON students FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON resumes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON ai_analysis FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON placement_scores FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON mock_interviews FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON roadmaps FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON leaderboard FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON bookmarks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON activity_log FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON feedback FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON notes FOR ALL USING (true) WITH CHECK (true);
