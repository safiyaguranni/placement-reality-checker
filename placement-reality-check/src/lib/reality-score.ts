import { RealityScore } from '@/types';

export function calculateRealityScore(params: {
  cgpa: number;
  atsScore: number;
  skillMatchPercent: number;
  projectCount: number;
  mockInterviewScore: number;
}): RealityScore {
  const { cgpa, atsScore, skillMatchPercent, projectCount, mockInterviewScore } = params;

  // CGPA Score (0-100): 10 CGPA = 100, 6 CGPA = 40
  const cgpa_score = Math.min(100, Math.max(0, (cgpa / 10) * 100));

  // ATS Score is already 0-100
  const ats_score = Math.min(100, Math.max(0, atsScore));

  // Skill Match is already 0-100 percent
  const skill_match_score = Math.min(100, Math.max(0, skillMatchPercent));

  // Project Score: 0 projects = 20, 1 = 40, 2 = 60, 3 = 80, 4+ = 100
  const project_quality_score = Math.min(100, Math.max(0, 20 + projectCount * 20));

  // Mock Interview Score is already 0-100
  const mock_interview_score = Math.min(100, Math.max(0, mockInterviewScore));

  // Weighted composite
  const total =
    cgpa_score * 0.20 +
    ats_score * 0.25 +
    skill_match_score * 0.25 +
    project_quality_score * 0.15 +
    mock_interview_score * 0.15;

  return {
    total: Math.round(total * 100) / 100,
    cgpa_score: Math.round(cgpa_score),
    ats_score: Math.round(ats_score),
    skill_match_score: Math.round(skill_match_score),
    project_quality_score: Math.round(project_quality_score),
    mock_interview_score: Math.round(mock_interview_score),
  };
}

export function getRealityVerdict(score: number): {
  label: string;
  color: string;
  description: string;
} {
  if (score >= 85) return {
    label: 'Excellent',
    color: '#10b981',
    description: 'You\'re highly competitive for top product companies. Keep up the momentum!',
  };
  if (score >= 70) return {
    label: 'Good',
    color: '#22c55e',
    description: 'Strong profile. Focus on weak areas to break into top-tier companies.',
  };
  if (score >= 55) return {
    label: 'Average',
    color: '#f59e0b',
    description: 'You have a solid foundation but need improvement in several areas.',
  };
  if (score >= 40) return {
    label: 'Below Average',
    color: '#f97316',
    description: 'Significant gaps exist. Intensive preparation needed in the next 2-3 months.',
  };
  return {
    label: 'Needs Work',
    color: '#ef4444',
    description: 'Major preparation required. Start with fundamentals and build up gradually.',
  };
}

export function getCompanyReadiness(realityScore: number): Array<{
  company: string;
  readiness: number;
  type: string;
}> {
  return [
    { company: 'Google', readiness: Math.max(0, realityScore - 40), type: 'Product (FAANG)' },
    { company: 'Amazon', readiness: Math.max(0, realityScore - 30), type: 'Product (FAANG)' },
    { company: 'Microsoft', readiness: Math.max(0, realityScore - 25), type: 'Product (FAANG)' },
    { company: 'Flipkart', readiness: Math.max(0, realityScore - 15), type: 'Product' },
    { company: 'Walmart', readiness: Math.max(0, realityScore - 10), type: 'Product' },
    { company: 'Deloitte', readiness: Math.min(100, realityScore + 5), type: 'Consulting' },
    { company: 'TCS', readiness: Math.min(100, realityScore + 15), type: 'Service' },
    { company: 'Infosys', readiness: Math.min(100, realityScore + 15), type: 'Service' },
    { company: 'Wipro', readiness: Math.min(100, realityScore + 20), type: 'Service' },
    { company: 'Cognizant', readiness: Math.min(100, realityScore + 20), type: 'Service' },
  ].map(c => ({ ...c, readiness: Math.round(Math.min(100, Math.max(0, c.readiness))) }));
}
