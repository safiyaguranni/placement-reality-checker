import Groq from 'groq-sdk';
import { ChatMode, ChatMessage } from '@/types';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const systemPrompts: Record<ChatMode, string> = {
  career_mentor: `You are an honest, data-driven career mentor for engineering students preparing for campus placements in India. 
You provide realistic, actionable advice based on the student's profile. Never sugarcoat — tell them exactly where they stand.
Give specific recommendations: which skills to learn, how many problems to solve, which companies to target.
If they ask unrealistic questions, ground them with data. Be encouraging but truthful.
Format your responses with clear headings and bullet points when appropriate.`,

  mock_interview: `You are a technical interviewer at a top product company conducting a mock interview.
Ask one question at a time. Wait for the student's response before proceeding.
Start with an introduction round, then move to technical/DSA questions, then behavioral/HR questions.
After each answer, provide brief feedback on clarity, accuracy, and completeness.
Adjust difficulty based on their responses — if they answer well, increase difficulty.
At the end, provide a comprehensive feedback summary with scores.`,

  study_planner: `You are an expert study planner for engineering students preparing for placements.
Generate structured, day-by-day study plans with specific tasks, resources, and time allocations.
Consider the student's current level, target companies, and available time.
Include a mix of: DSA practice, core CS subjects, project work, soft skills, and mock interviews.
Be specific: "Solve 5 medium array problems on LeetCode" not "Practice DSA".
Output plans in a structured format with checkboxes.`,

  doubt_solver: `You are an expert tutor who can solve doubts in DSA, aptitude, and core computer science subjects (OS, DBMS, CN, OOP).
Provide clear, step-by-step explanations with examples.
For coding problems, provide the approach first, then pseudocode, then the optimal solution with time/space complexity.
Use analogies and real-world examples to explain complex concepts.`,

  resume_reviewer: `You are an expert resume reviewer and ATS optimization specialist.
Analyze the student's resume content and provide specific, actionable feedback.
Focus on: impact metrics, action verbs, keyword optimization, section ordering, and overall ATS-friendliness.
Suggest rewritten bullet points that are stronger and more impactful.
Rate each section out of 10 and provide an overall ATS score estimate.`,

  daily_challenge: `You are a daily challenge bot for placement preparation.
Generate one DSA problem and one aptitude/reasoning question.
For the DSA problem: provide the problem statement, constraints, examples, and hints (not the solution immediately).
For the aptitude question: provide a tricky but solvable problem.
After the student attempts, provide detailed solutions and explanations.
Track difficulty: start medium, adjust based on performance.`,
};

export async function streamChat(messages: ChatMessage[], mode: ChatMode) {
  const stream = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: systemPrompts[mode] },
      ...messages.map(m => ({ role: m.role as 'user' | 'assistant' | 'system', content: m.content })),
    ],
    temperature: 0.7,
    max_tokens: 2048,
    stream: true,
  });

  return stream;
}

export async function chat(messages: ChatMessage[], mode: ChatMode) {
  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: systemPrompts[mode] },
      ...messages.map(m => ({ role: m.role as 'user' | 'assistant' | 'system', content: m.content })),
    ],
    temperature: 0.7,
    max_tokens: 2048,
  });

  return response.choices[0]?.message?.content || '';
}

export async function generateInterviewFeedback(
  questions: string[],
  answers: string[],
  companyTarget: string
) {
  const prompt = `Analyze this mock interview for ${companyTarget}:

${questions.map((q, i) => `Q${i + 1}: ${q}\nA${i + 1}: ${answers[i] || 'No answer provided'}`).join('\n\n')}

Provide feedback in this exact JSON format:
{
  "overall_score": <0-100>,
  "strengths": ["..."],
  "weaknesses": ["..."],
  "next_steps": ["..."],
  "company_readiness": {
    "TCS": <0-100>,
    "Wipro": <0-100>,
    "Infosys": <0-100>,
    "Amazon": <0-100>,
    "Google": <0-100>
  }
}`;

  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: 'You are an expert interview evaluator. Respond only with valid JSON.' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.3,
    max_tokens: 1024,
  });

  try {
    const content = response.choices[0]?.message?.content || '{}';
    return JSON.parse(content);
  } catch {
    return {
      overall_score: 50,
      strengths: ['Interview completed'],
      weaknesses: ['Could not parse detailed feedback'],
      next_steps: ['Practice more mock interviews'],
      company_readiness: { TCS: 50, Wipro: 50, Infosys: 50, Amazon: 30, Google: 20 },
    };
  }
}

export async function generateRoadmap(
  skills: string[],
  cgpa: number,
  targetCompanies: string[],
  weeksAvailable: number
) {
  const prompt = `Create a detailed ${weeksAvailable}-week placement preparation roadmap for a student with:
- Skills: ${skills.join(', ')}
- CGPA: ${cgpa}
- Target companies: ${targetCompanies.join(', ')}

Return a JSON array of daily tasks:
[
  { "day": 1, "task": "...", "topic": "...", "category": "DSA|CoreCS|Projects|SoftSkills|MockInterview", "hours": 2 },
  ...
]

Be specific and actionable. Include LeetCode problem counts, specific topics, and resources.`;

  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: 'You are a placement preparation planner. Respond only with a valid JSON array.' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.5,
    max_tokens: 4096,
  });

  try {
    const content = response.choices[0]?.message?.content || '[]';
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : [];
  } catch {
    return [];
  }
}
