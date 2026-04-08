import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ---- Student helpers ----
export async function getStudent(id: string) {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
}

export async function upsertStudent(student: Record<string, unknown>) {
  const { data, error } = await supabase
    .from('students')
    .upsert(student)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ---- Resume helpers ----
export async function getResumes(studentId: string) {
  const { data, error } = await supabase
    .from('resumes')
    .select('*')
    .eq('student_id', studentId)
    .order('uploaded_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function insertResume(resume: Record<string, unknown>) {
  const { data, error } = await supabase
    .from('resumes')
    .insert(resume)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ---- AI Analysis helpers ----
export async function getAnalysis(resumeId: string) {
  const { data, error } = await supabase
    .from('ai_analysis')
    .select('*')
    .eq('resume_id', resumeId)
    .single();
  if (error) throw error;
  return data;
}

export async function insertAnalysis(analysis: Record<string, unknown>) {
  const { data, error } = await supabase
    .from('ai_analysis')
    .insert(analysis)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ---- Placement Score helpers ----
export async function getPlacementScores(studentId: string) {
  const { data, error } = await supabase
    .from('placement_scores')
    .select('*')
    .eq('student_id', studentId)
    .order('recorded_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function insertPlacementScore(score: Record<string, unknown>) {
  const { data, error } = await supabase
    .from('placement_scores')
    .insert(score)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ---- Mock Interview helpers ----
export async function getMockInterviews(studentId: string) {
  const { data, error } = await supabase
    .from('mock_interviews')
    .select('*')
    .eq('student_id', studentId)
    .order('completed_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function insertMockInterview(interview: Record<string, unknown>) {
  const { data, error } = await supabase
    .from('mock_interviews')
    .insert(interview)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ---- Roadmap helpers ----
export async function getRoadmap(studentId: string) {
  const { data, error } = await supabase
    .from('roadmaps')
    .select('*')
    .eq('student_id', studentId)
    .order('generated_at', { ascending: false })
    .limit(1)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function upsertRoadmap(roadmap: Record<string, unknown>) {
  const { data, error } = await supabase
    .from('roadmaps')
    .upsert(roadmap)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ---- Leaderboard helpers ----
export async function getLeaderboard(limit = 50) {
  const { data, error } = await supabase
    .from('leaderboard')
    .select('*, students(name)')
    .order('points', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data;
}

export async function updateLeaderboardPoints(studentId: string, points: number) {
  const { data, error } = await supabase
    .from('leaderboard')
    .upsert({ student_id: studentId, points, updated_at: new Date().toISOString() })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ---- Activity Log helpers ----
export async function logActivity(studentId: string, action: string, metadata: Record<string, unknown> = {}) {
  const { error } = await supabase
    .from('activity_log')
    .insert({ student_id: studentId, action, metadata });
  if (error) console.error('Failed to log activity:', error);
}

// ---- Notes helpers ----
export async function getNotes(studentId: string) {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .eq('student_id', studentId)
    .order('uploaded_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function insertNote(note: Record<string, unknown>) {
  const { data, error } = await supabase
    .from('notes')
    .insert(note)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteNote(noteId: string) {
  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', noteId);
  if (error) throw error;
}

// ---- Storage helpers ----
export async function uploadFile(bucket: string, path: string, file: File | Blob) {
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { upsert: true });
  if (error) throw error;
  const { data: urlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path);
  return urlData.publicUrl;
}

export async function deleteFile(bucket: string, path: string) {
  const { error } = await supabase.storage
    .from(bucket)
    .remove([path]);
  if (error) throw error;
}
