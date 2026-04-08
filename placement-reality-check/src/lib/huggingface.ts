const HF_API_URL = 'https://api-inference.huggingface.co/models';

async function hfQuery(model: string, payload: Record<string, unknown>) {
  const response = await fetch(`${HF_API_URL}/${model}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.HF_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`HuggingFace API error (${response.status}): ${error}`);
  }

  return response.json();
}

// ---- Resume Summarization ----
export async function summarizeResume(resumeText: string): Promise<string> {
  try {
    const result = await hfQuery('facebook/bart-large-cnn', {
      inputs: resumeText.slice(0, 3000),
      parameters: { max_length: 250, min_length: 50 },
    });
    return Array.isArray(result) ? result[0]?.summary_text || '' : result?.summary_text || '';
  } catch (error) {
    console.error('Summarization error:', error);
    return 'Could not generate summary. Please try again later.';
  }
}

// ---- Skill Extraction (NER) ----
export async function extractSkills(resumeText: string): Promise<string[]> {
  try {
    const result = await hfQuery('dslim/bert-base-NER', {
      inputs: resumeText.slice(0, 2000),
    });

    if (!Array.isArray(result)) return [];

    // Extract unique entity words (filter ORG and MISC which often contain skill/tech names)
    const skills = result
      .filter((entity: { entity_group: string; score: number }) =>
        ['ORG', 'MISC'].includes(entity.entity_group) && entity.score > 0.5
      )
      .map((entity: { word: string }) => entity.word.replace(/^##/, '').trim())
      .filter((word: string) => word.length > 1);

    // Also extract common tech skills via keyword matching
    const techSkills = extractTechSkillsManual(resumeText);

    return [...new Set([...skills, ...techSkills])];
  } catch (error) {
    console.error('Skill extraction error:', error);
    return extractTechSkillsManual(resumeText);
  }
}

// Manual tech skill extractor as fallback
function extractTechSkillsManual(text: string): string[] {
  const knownSkills = [
    'Python', 'Java', 'JavaScript', 'TypeScript', 'C++', 'C#', 'Go', 'Rust', 'Ruby', 'PHP', 'Swift', 'Kotlin',
    'React', 'Angular', 'Vue', 'Next.js', 'Node.js', 'Express', 'Django', 'Flask', 'Spring Boot', 'FastAPI',
    'HTML', 'CSS', 'Tailwind', 'Bootstrap', 'SASS', 'SCSS',
    'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Firebase', 'Supabase', 'DynamoDB', 'Cassandra',
    'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'CI/CD', 'Jenkins', 'GitHub Actions',
    'TensorFlow', 'PyTorch', 'Scikit-learn', 'Pandas', 'NumPy', 'Keras', 'OpenCV',
    'Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision', 'Data Science',
    'REST API', 'GraphQL', 'WebSocket', 'Microservices',
    'Git', 'Linux', 'Agile', 'Scrum', 'JIRA',
    'SQL', 'NoSQL', 'Data Structures', 'Algorithms', 'System Design',
    'Figma', 'Adobe XD', 'Photoshop',
  ];

  const normalizedText = text.toLowerCase();
  return knownSkills.filter(skill =>
    normalizedText.includes(skill.toLowerCase())
  );
}

// ---- Domain Classification (Zero-shot) ----
export async function classifyDomain(resumeText: string): Promise<{ domain: string; confidence: number }> {
  const candidateLabels = [
    'Web Development',
    'Artificial Intelligence and Machine Learning',
    'Data Science and Analytics',
    'Core Engineering',
    'DevOps and Cloud Computing',
    'Mobile App Development',
    'Cybersecurity',
  ];

  try {
    const result = await hfQuery('facebook/bart-large-mnli', {
      inputs: resumeText.slice(0, 2000),
      parameters: { candidate_labels: candidateLabels },
    });

    return {
      domain: result.labels?.[0] || 'General',
      confidence: result.scores?.[0] || 0,
    };
  } catch (error) {
    console.error('Domain classification error:', error);
    return { domain: 'General', confidence: 0 };
  }
}

// ---- Resume vs Job Description Matching ----
export async function matchResumeToJD(resumeText: string, jdText: string): Promise<number> {
  try {
    const result = await hfQuery('sentence-transformers/all-MiniLM-L6-v2', {
      inputs: {
        source_sentence: resumeText.slice(0, 1000),
        sentences: [jdText.slice(0, 1000)],
      },
    });

    return Array.isArray(result) ? result[0] || 0 : 0;
  } catch (error) {
    console.error('JD matching error:', error);
    return 0;
  }
}

// ---- Grammar Check (simplified; uses text-generation approach) ----
export async function checkGrammar(text: string): Promise<string> {
  try {
    const result = await hfQuery('prithivida/grammar_error_correcter_v1', {
      inputs: `gec: ${text.slice(0, 500)}`,
    });
    return Array.isArray(result) ? result[0]?.generated_text || text : text;
  } catch {
    return text;
  }
}
