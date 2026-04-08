import { NextRequest, NextResponse } from 'next/server';
import { predictPlacement } from '@/lib/kaggle-models';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { cgpa, skills_count, projects_count, has_internship, branch } = body;

    if (cgpa === undefined || cgpa === null) {
      return NextResponse.json({ error: 'CGPA is required' }, { status: 400 });
    }

    const prediction = predictPlacement({
      cgpa: Number(cgpa),
      skills_count: Number(skills_count) || 0,
      projects_count: Number(projects_count) || 0,
      has_internship: Boolean(has_internship),
      branch: branch || 'Computer Science',
    });

    return NextResponse.json({ success: true, prediction });
  } catch (error) {
    console.error('Placement predict error:', error);
    return NextResponse.json({ error: 'Failed to predict placement' }, { status: 500 });
  }
}
