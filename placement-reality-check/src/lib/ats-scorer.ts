import { ATSScoreBreakdown } from '@/types';

const REQUIRED_SECTIONS = [
  'education', 'skills', 'projects', 'experience', 'work experience',
  'objective', 'summary', 'certifications', 'achievements',
];

const ACTION_VERBS = [
  'achieved', 'built', 'created', 'designed', 'developed', 'engineered',
  'implemented', 'improved', 'launched', 'led', 'managed', 'optimized',
  'reduced', 'resolved', 'scaled', 'streamlined', 'automated', 'delivered',
  'analyzed', 'collaborated', 'coordinated', 'established', 'integrated',
  'mentored', 'organized', 'spearheaded', 'transformed', 'architected',
];

const ROLE_KEYWORDS: Record<string, string[]> = {
  'Software Engineer': [
    'algorithms', 'data structures', 'api', 'microservices', 'database', 'testing',
    'agile', 'git', 'ci/cd', 'system design', 'oop', 'design patterns',
  ],
  'Data Analyst': [
    'sql', 'python', 'tableau', 'power bi', 'excel', 'statistics',
    'data visualization', 'etl', 'dashboard', 'reporting', 'analysis',
  ],
  'Frontend Developer': [
    'react', 'javascript', 'css', 'html', 'responsive', 'ui/ux',
    'typescript', 'webpack', 'accessibility', 'performance', 'spa',
  ],
  'ML Engineer': [
    'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'nlp',
    'computer vision', 'model training', 'feature engineering', 'python', 'scikit-learn',
  ],
};

export function calculateATSScore(
  resumeText: string,
  targetRole: string = 'Software Engineer'
): ATSScoreBreakdown {
  const normalizedText = resumeText.toLowerCase();
  const lines = resumeText.split('\n').filter(l => l.trim());

  // 1. Keyword Score (25 points)
  const roleKeywords = ROLE_KEYWORDS[targetRole] || ROLE_KEYWORDS['Software Engineer'];
  const matchedKeywords = roleKeywords.filter(kw => normalizedText.includes(kw));
  const keywordScore = Math.min(25, Math.round((matchedKeywords.length / roleKeywords.length) * 25));

  // 2. Section Completeness (25 points)
  const foundSections = REQUIRED_SECTIONS.filter(section =>
    normalizedText.includes(section)
  );
  const sectionScore = Math.min(25, Math.round((foundSections.length / 5) * 25)); // Need at least 5 key sections

  // 3. Formatting Score (20 points)
  let formattingScore = 20;
  const formattingIssues: string[] = [];

  if (lines.length < 15) {
    formattingScore -= 5;
    formattingIssues.push('Resume appears too short (< 15 lines)');
  }
  if (lines.length > 80) {
    formattingScore -= 3;
    formattingIssues.push('Resume may be too long (> 80 lines)');
  }
  if (!resumeText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)) {
    formattingScore -= 4;
    formattingIssues.push('No email address found');
  }
  if (!resumeText.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/)) {
    formattingScore -= 3;
    formattingIssues.push('No phone number found');
  }
  formattingScore = Math.max(0, formattingScore);

  // 4. Action Verb Score (15 points)
  const usedActionVerbs = ACTION_VERBS.filter(verb => normalizedText.includes(verb));
  const actionVerbScore = Math.min(15, Math.round((usedActionVerbs.length / 8) * 15));
  const missingVerbs = ACTION_VERBS.filter(v => !normalizedText.includes(v)).slice(0, 5);

  // 5. Quantification Score (15 points)
  const quantPatterns = resumeText.match(/\d+[\s]?(%|percent|x|times|users|customers|projects|hours|days|weeks)/gi) || [];
  const quantScore = Math.min(15, quantPatterns.length * 3);
  const quantIssues: string[] = [];
  if (quantScore < 10) {
    quantIssues.push('Add more quantified achievements (e.g., "improved performance by 30%")');
  }

  const total = keywordScore + sectionScore + formattingScore + actionVerbScore + quantScore;

  return {
    total,
    keyword_score: keywordScore,
    section_completeness: sectionScore,
    formatting_score: formattingScore,
    action_verb_score: actionVerbScore,
    quantification_score: quantScore,
    details: {
      matched_keywords: matchedKeywords,
      missing_keywords: roleKeywords.filter(kw => !normalizedText.includes(kw)),
      found_sections: foundSections,
      missing_sections: REQUIRED_SECTIONS.filter(s => !normalizedText.includes(s)),
      used_action_verbs: usedActionVerbs,
      suggested_action_verbs: missingVerbs,
      formatting_issues: formattingIssues,
      quantification_tips: quantIssues,
    },
  };
}
