// ============================================
// Placement Reality Check — Type Definitions
// ============================================

export interface Student {
  id: string;
  name: string;
  email: string;
  college: string;
  branch: string;
  cgpa: number;
  year_of_study: number;
  skills: string[];
  projects: Project[];
  created_at: string;
}

export interface Project {
  title: string;
  description: string;
  tech_stack: string[];
}

export interface Resume {
  id: string;
  student_id: string;
  file_url: string;
  version: number;
  ats_score: number | null;
  summary: string | null;
  extracted_skills: string[];
  uploaded_at: string;
}

export interface AIAnalysis {
  id: string;
  resume_id: string;
  student_id: string;
  domain: string;
  weak_areas: string[];
  strong_areas: string[];
  suggestions: Suggestion[];
  tell_me_about_yourself: string;
  created_at: string;
}

export interface Suggestion {
  category: string;
  text: string;
  priority: 'high' | 'medium' | 'low';
}

export interface PlacementScore {
  id: string;
  student_id: string;
  reality_score: number;
  placement_probability: number;
  skill_gap_score: number;
  project_score: number;
  cgpa_score: number;
  recorded_at: string;
}

export interface MockInterview {
  id: string;
  student_id: string;
  interview_type: 'HR' | 'Technical' | 'DSA';
  company_target: string;
  questions: InterviewQuestion[];
  responses: InterviewResponse[];
  feedback: InterviewFeedback | null;
  confidence_score: number | null;
  completed_at: string;
}

export interface InterviewQuestion {
  round: number;
  question: string;
  type: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface InterviewResponse {
  question_index: number;
  answer: string;
  time_taken: number;
}

export interface InterviewFeedback {
  overall_score: number;
  strengths: string[];
  weaknesses: string[];
  next_steps: string[];
  company_readiness: Record<string, number>;
}

export interface Roadmap {
  id: string;
  student_id: string;
  plan: RoadmapItem[];
  generated_at: string;
  updated_at: string;
}

export interface RoadmapItem {
  day: number;
  task: string;
  topic: string;
  status: 'pending' | 'in_progress' | 'completed';
  category: string;
}

export interface LeaderboardEntry {
  id: string;
  student_id: string;
  student_name?: string;
  points: number;
  badges: string[];
  rank: number;
  streak_days: number;
  updated_at: string;
}

export interface Bookmark {
  id: string;
  student_id: string;
  company_name: string;
  role: string;
  job_description: string;
  saved_at: string;
}

export interface ActivityLog {
  id: string;
  student_id: string;
  action: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface Note {
  id: string;
  student_id: string;
  file_name: string;
  file_url: string;
  file_size: number;
  file_type: string;
  uploaded_at: string;
}

export type ChatMode = 
  | 'career_mentor'
  | 'mock_interview'
  | 'study_planner'
  | 'doubt_solver'
  | 'resume_reviewer'
  | 'daily_challenge';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface ATSScoreBreakdown {
  total: number;
  keyword_score: number;
  section_completeness: number;
  formatting_score: number;
  action_verb_score: number;
  quantification_score: number;
  details: Record<string, string[]>;
}

export interface RealityScore {
  total: number;
  cgpa_score: number;
  ats_score: number;
  skill_match_score: number;
  project_quality_score: number;
  mock_interview_score: number;
}

export interface PlacementDataPoint {
  gender: string;
  ssc_p: number;
  hsc_p: number;
  degree_p: number;
  workex: string;
  etest_p: number;
  specialisation: string;
  mba_p: number;
  status: string;
  salary: number | null;
}

export interface CompanyReadiness {
  company: string;
  readiness_score: number;
  missing_skills: string[];
  timeline_weeks: number;
  type: 'product' | 'service' | 'startup';
}
